import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_CATEGORY_LIMITS } from "./constants";
import { daysAgoISO, daysFromNowISO } from "./format";
import {
  AlternativeSuggestion,
  BudgetSettings,
  Expense,
  ExpenseCategory,
  PlannedCommitment,
  StudentPerk,
  Subscription,
  VitAccountSummary,
} from "./types";
import { getYearOfStudyInfo, parseVitEmail, ParsedVitEmail } from "./vit";

const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(process.cwd(), "data", "nexus-spend-accounts.db");

declare global {
  // eslint-disable-next-line no-var
  var __nexusSpendMultiDb: DatabaseSync | undefined;
}

export function getDb(): DatabaseSync {
  if (!global.__nexusSpendMultiDb) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA busy_timeout = 5000;");
    db.exec("PRAGMA foreign_keys = ON;");
    initSchema(db);
    global.__nexusSpendMultiDb = db;
  }
  return global.__nexusSpendMultiDb;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      vit_email TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      batch_year INTEGER NOT NULL,
      year_of_study INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      account_email TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      batch_year INTEGER NOT NULL DEFAULT 2024,
      campus TEXT NOT NULL DEFAULT 'VIT Chennai',
      currency TEXT NOT NULL DEFAULT 'INR',
      monthly_budget REAL NOT NULL DEFAULT 10000,
      emergency_buffer REAL NOT NULL DEFAULT 3000,
      emergency_buffer_target REAL NOT NULL DEFAULT 5000,
      category_limits TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      account_email TEXT NOT NULL,
      merchant TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      source TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      items TEXT NOT NULL DEFAULT '[]',
      is_recurring INTEGER NOT NULL DEFAULT 0,
      confidence REAL,
      delivery_fee REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_account ON expenses(account_email, date DESC);

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      account_email TEXT NOT NULL,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      cycle TEXT NOT NULL,
      next_billing_date TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      payment_method TEXT NOT NULL,
      student_tip TEXT NOT NULL DEFAULT '',
      potential_monthly_saving REAL NOT NULL DEFAULT 0,
      last_used_days_ago INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_subs_account ON subscriptions(account_email);

    CREATE TABLE IF NOT EXISTS planned_commitments (
      id TEXT PRIMARY KEY,
      account_email TEXT NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL DEFAULT 'Trip',
      target_date TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_commitments_account ON planned_commitments(account_email);

    CREATE TABLE IF NOT EXISTS alternatives (
      id TEXT PRIMARY KEY,
      account_email TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      current_habit TEXT NOT NULL,
      current_monthly_cost REAL NOT NULL,
      suggested_alternative TEXT NOT NULL,
      estimated_monthly_cost REAL NOT NULL,
      monthly_savings REAL NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'easy',
      accepted INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'smart-local',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_alternatives_account ON alternatives(account_email);

    CREATE TABLE IF NOT EXISTS student_perks (
      row_id TEXT PRIMARY KEY,
      account_email TEXT NOT NULL,
      perk_id TEXT NOT NULL,
      title TEXT NOT NULL,
      provider TEXT NOT NULL,
      category TEXT NOT NULL,
      regular_monthly_value REAL NOT NULL,
      student_price_text TEXT NOT NULL,
      estimated_annual_saving REAL NOT NULL,
      how_to_claim TEXT NOT NULL,
      requires_vit_email INTEGER NOT NULL DEFAULT 1,
      link TEXT NOT NULL,
      claimed INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_perks_account ON student_perks(account_email);
  `);
}

function getDefaultPerks(): StudentPerk[] {
  return [
    {
      id: "perk-github",
      title: "GitHub Student Developer Pack",
      provider: "GitHub Education",
      category: "Tech & Dev",
      regularMonthlyValue: 1600,
      studentPriceText: "FREE (with college ID/email)",
      estimatedAnnualSaving: 19200,
      howToClaim:
        "Apply at education.github.com/pack with your @vitstudent.ac.in email & VIT ID card photo. Unlocks Copilot, Namecheap domain, DigitalOcean credits & more.",
      requiresVitEmail: true,
      link: "https://education.github.com/pack",
      claimed: false,
    },
    {
      id: "perk-spotify",
      title: "Spotify Premium Student",
      provider: "Spotify",
      category: "Entertainment",
      regularMonthlyValue: 119,
      studentPriceText: "₹59/mo (50% off)",
      estimatedAnnualSaving: 720,
      howToClaim:
        "Verify enrollment via SheerID using your VIT Chennai fee receipt or ID card on Spotify Student page.",
      requiresVitEmail: true,
      link: "https://www.spotify.com/in-en/student/",
      claimed: false,
    },
    {
      id: "perk-youtube",
      title: "YouTube Premium Student",
      provider: "Google / YouTube",
      category: "Entertainment",
      regularMonthlyValue: 149,
      studentPriceText: "₹89/mo (40% off)",
      estimatedAnnualSaving: 720,
      howToClaim:
        "Open YouTube → Paid Memberships → Student Plan and verify through SheerID (renewable yearly).",
      requiresVitEmail: true,
      link: "https://www.youtube.com/premium/student",
      claimed: false,
    },
    {
      id: "perk-notion",
      title: "Notion Plus for Education",
      provider: "Notion",
      category: "Productivity",
      regularMonthlyValue: 820,
      studentPriceText: "FREE (Education Plus)",
      estimatedAnnualSaving: 9840,
      howToClaim:
        "Sign in with @vitstudent.ac.in email → Settings → Upgrade → Get free Education plan for unlimited pages & file uploads.",
      requiresVitEmail: true,
      link: "https://www.notion.so/product/notion-for-education",
      claimed: false,
    },
    {
      id: "perk-figma",
      title: "Figma Professional (Education)",
      provider: "Figma",
      category: "Tech & Dev",
      regularMonthlyValue: 1200,
      studentPriceText: "FREE for students",
      estimatedAnnualSaving: 14400,
      howToClaim:
        "Verify on figma.com/education using your VIT email — great for UI/UX hackathons and club posters.",
      requiresVitEmail: true,
      link: "https://www.figma.com/education/",
      claimed: false,
    },
    {
      id: "perk-jetbrains",
      title: "JetBrains All Products Pack",
      provider: "JetBrains",
      category: "Tech & Dev",
      regularMonthlyValue: 2200,
      studentPriceText: "FREE (IntelliJ, PyCharm, WebStorm)",
      estimatedAnnualSaving: 26400,
      howToClaim:
        "Apply with your @vitstudent.ac.in address at jetbrains.com/community/education. Renews annually while enrolled.",
      requiresVitEmail: true,
      link: "https://www.jetbrains.com/community/education/",
      claimed: false,
    },
    {
      id: "perk-prime",
      title: "Amazon Prime Youth Offer",
      provider: "Amazon India",
      category: "Shopping",
      regularMonthlyValue: 125,
      studentPriceText: "50% Cashback (Age 18–24)",
      estimatedAnnualSaving: 750,
      howToClaim:
        "Verify age 18–24 with Aadhaar/PAN on Amazon Prime Youth Offer page to get ₹750 cashback on annual plan.",
      requiresVitEmail: false,
      link: "https://www.amazon.in/amazonprime",
      claimed: false,
    },
    {
      id: "perk-microsoft",
      title: "Microsoft 365 & 1TB OneDrive",
      provider: "Microsoft",
      category: "Cloud",
      regularMonthlyValue: 490,
      studentPriceText: "FREE with college email",
      estimatedAnnualSaving: 5880,
      howToClaim:
        "Check Office 365 Education with your VIT email for Word, Excel, PowerPoint & OneDrive backups (ditch paid Google One!).",
      requiresVitEmail: true,
      link: "https://www.microsoft.com/en-in/education/products/office",
      claimed: false,
    },
    {
      id: "perk-canva",
      title: "UNiDAYS Tech & Fashion Discounts",
      provider: "UNiDAYS / Apple / Samsung",
      category: "Campus",
      regularMonthlyValue: 400,
      studentPriceText: "Up to 10–30% off laptops & tech",
      estimatedAnnualSaving: 4800,
      howToClaim:
        "Register on UNiDAYS (myunidays.com) with your VIT Chennai email for Apple, Samsung, Nike & Levi's student discounts.",
      requiresVitEmail: true,
      link: "https://www.myunidays.com/IN/en-IN",
      claimed: false,
    },
  ];
}

function seedPerksForAccount(db: DatabaseSync, accountEmail: string, markTwoClaimed: boolean): void {
  const perks = getDefaultPerks();
  const insertPerk = db.prepare(
    `INSERT OR IGNORE INTO student_perks (row_id, account_email, perk_id, title, provider, category, regular_monthly_value, student_price_text, estimated_annual_saving, how_to_claim, requires_vit_email, link, claimed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  perks.forEach((p) => {
    const claimed = markTwoClaimed && (p.id === "perk-github" || p.id === "perk-notion") ? 1 : 0;
    insertPerk.run(
      `${accountEmail}::${p.id}`,
      accountEmail,
      p.id,
      p.title,
      p.provider,
      p.category,
      p.regularMonthlyValue,
      p.studentPriceText,
      p.estimatedAnnualSaving,
      p.howToClaim,
      p.requiresVitEmail ? 1 : 0,
      p.link,
      claimed
    );
  });
}

export function ensureAccount(
  db: DatabaseSync,
  parsed: ParsedVitEmail,
  options?: { seedDemoData?: boolean }
): { created: boolean; account: VitAccountSummary } {
  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT * FROM accounts WHERE vit_email = ?")
    .get(parsed.email);

  if (existing) {
    db.prepare("UPDATE accounts SET last_login_at = ?, year_of_study = ? WHERE vit_email = ?").run(
      now,
      parsed.yearOfStudy,
      parsed.email
    );
    const info = getYearOfStudyInfo(Number(existing.batch_year));
    return {
      created: false,
      account: {
        vitEmail: String(existing.vit_email),
        studentName: String(existing.student_name),
        batchYear: Number(existing.batch_year),
        yearOfStudyLabel: info.yearLabel,
        createdAt: String(existing.created_at),
        lastLoginAt: now,
      },
    };
  }

  // Create new unique VIT student account
  db.prepare(
    `INSERT INTO accounts (vit_email, student_name, batch_year, year_of_study, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(parsed.email, parsed.firstName, parsed.batchYear, parsed.yearOfStudy, now, now);

  db.prepare(
    `INSERT INTO settings (account_email, student_name, batch_year, campus, currency, monthly_budget, emergency_buffer, emergency_buffer_target, category_limits, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    parsed.email,
    parsed.firstName,
    parsed.batchYear,
    "VIT Chennai",
    "INR",
    10000,
    3000,
    5000,
    JSON.stringify(DEFAULT_CATEGORY_LIMITS),
    now
  );

  if (options?.seedDemoData !== false) {
    seedAccountData(db, parsed.email, false);
  } else {
    seedPerksForAccount(db, parsed.email, false);
  }

  return {
    created: true,
    account: {
      vitEmail: parsed.email,
      studentName: parsed.firstName,
      batchYear: parsed.batchYear,
      yearOfStudyLabel: parsed.yearLabel,
      createdAt: now,
      lastLoginAt: now,
    },
  };
}

export function listAccounts(db: DatabaseSync): VitAccountSummary[] {
  const rows = db.prepare("SELECT * FROM accounts ORDER BY last_login_at DESC LIMIT 8").all();
  return rows.map((row) => {
    const batchYear = Number(row.batch_year);
    return {
      vitEmail: String(row.vit_email),
      studentName: String(row.student_name),
      batchYear,
      yearOfStudyLabel: getYearOfStudyInfo(batchYear).yearLabel,
      createdAt: String(row.created_at),
      lastLoginAt: String(row.last_login_at),
    };
  });
}

export function seedAccountData(db: DatabaseSync, accountEmail: string, wipeFirst = true): void {
  if (wipeFirst) {
    db.prepare("DELETE FROM expenses WHERE account_email = ?").run(accountEmail);
    db.prepare("DELETE FROM subscriptions WHERE account_email = ?").run(accountEmail);
    db.prepare("DELETE FROM planned_commitments WHERE account_email = ?").run(accountEmail);
    db.prepare("DELETE FROM alternatives WHERE account_email = ?").run(accountEmail);
    db.prepare("DELETE FROM student_perks WHERE account_email = ?").run(accountEmail);
  }

  const now = new Date().toISOString();
  const sampleExpenses: Array<Omit<Expense, "id" | "createdAt">> = [
    {
      merchant: "Swiggy - Al-Arabian Shawarma",
      amount: 342,
      category: "Food & Delivery",
      date: daysAgoISO(0),
      paymentMethod: "UPI (GPay)",
      source: "screenshot",
      notes: "Late-night order near Gate 1",
      items: [
        { name: "Chicken Loaded Shawarma", price: 199, qty: 1 },
        { name: "Mint Lime Cooler", price: 65, qty: 1 },
        { name: "Delivery + Platform + GST", price: 78, qty: 1 },
      ],
      isRecurring: false,
      confidence: 0.96,
      deliveryFee: 48,
    },
    {
      merchant: "Gazebo Food Court",
      amount: 160,
      category: "Campus Snacks",
      date: daysAgoISO(1),
      paymentMethod: "UPI (GPay)",
      source: "screenshot",
      notes: "Between AB1 & AB2 labs",
      items: [
        { name: "Cold Coffee", price: 90, qty: 1 },
        { name: "Peri Peri Fries", price: 70, qty: 1 },
      ],
      isRecurring: false,
      confidence: 0.94,
      deliveryFee: 0,
    },
    {
      merchant: "Uber Auto → Tambaram",
      amount: 295,
      category: "Transport",
      date: daysAgoISO(2),
      paymentMethod: "UPI (Paytm)",
      source: "screenshot",
      notes: "Missed MTC 515 bus",
      items: [{ name: "VIT Gate 1 → Tambaram Station", price: 295, qty: 1 }],
      isRecurring: false,
      confidence: 0.95,
      deliveryFee: 0,
    },
    {
      merchant: "Zomato - Khalids Biryani",
      amount: 289,
      category: "Food & Delivery",
      date: daysAgoISO(3),
      paymentMethod: "UPI (PhonePe)",
      source: "screenshot",
      notes: "Skipped hostel mess dinner",
      items: [
        { name: "Chicken Dum Biryani Single", price: 229, qty: 1 },
        { name: "Delivery + Packaging", price: 60, qty: 1 },
      ],
      isRecurring: false,
      confidence: 0.92,
      deliveryFee: 45,
    },
    {
      merchant: "VIT Print Shop (AB1)",
      amount: 145,
      category: "Study & Books",
      date: daysAgoISO(4),
      paymentMethod: "UPI (GPay)",
      source: "manual",
      notes: "OS & DBMS lab manual binding",
      items: [{ name: "Spiral bound lab record + printouts", price: 145, qty: 1 }],
      isRecurring: false,
      deliveryFee: 0,
    },
    {
      merchant: "North Square Momo Stall",
      amount: 110,
      category: "Campus Snacks",
      date: daysAgoISO(4),
      paymentMethod: "UPI (GPay)",
      source: "manual",
      notes: "Evening snack with club team",
      items: [{ name: "Steamed Chicken Momos", price: 110, qty: 1 }],
      isRecurring: false,
      deliveryFee: 0,
    },
    {
      merchant: "MTC 515 Bus",
      amount: 20,
      category: "Transport",
      date: daysAgoISO(5),
      paymentMethod: "Cash",
      source: "manual",
      notes: "VIT Gate 1 to Tambaram",
      items: [{ name: "Student bus ticket", price: 20, qty: 1 }],
      isRecurring: false,
      deliveryFee: 0,
    },
    {
      merchant: "Spotify India",
      amount: 119,
      category: "Subscriptions",
      date: daysAgoISO(6),
      paymentMethod: "UPI (PhonePe)",
      source: "sms",
      notes: "AutoPay mandate (Individual plan)",
      items: [{ name: "Spotify Individual Monthly", price: 119, qty: 1 }],
      isRecurring: true,
      confidence: 0.98,
      deliveryFee: 0,
    },
    {
      merchant: "Swiggy Instamart",
      amount: 268,
      category: "Groceries",
      date: daysAgoISO(7),
      paymentMethod: "UPI (GPay)",
      source: "receipt",
      notes: "Maggi, oats & peanut butter",
      items: [
        { name: "Maggi 6-Pack", price: 84, qty: 1 },
        { name: "Peanut Butter 350g", price: 145, qty: 1 },
        { name: "Handling & Delivery Fee", price: 39, qty: 1 },
      ],
      isRecurring: false,
      confidence: 0.93,
      deliveryFee: 39,
    },
    {
      merchant: "BookMyShow - Phoenix Velachery",
      amount: 280,
      category: "Entertainment",
      date: daysAgoISO(8),
      paymentMethod: "Card",
      source: "receipt",
      notes: "Weekend movie ticket",
      items: [{ name: "Standard ticket + convenience fee", price: 280, qty: 1 }],
      isRecurring: false,
      confidence: 0.91,
      deliveryFee: 0,
    },
    {
      merchant: "Swiggy - KFC Kelambakkam",
      amount: 315,
      category: "Food & Delivery",
      date: daysAgoISO(10),
      paymentMethod: "UPI (GPay)",
      source: "screenshot",
      notes: "Late-night coding sprint order",
      items: [
        { name: "Classic Zinger Burger", price: 209, qty: 1 },
        { name: "Pepsi + Delivery + Fees", price: 106, qty: 1 },
      ],
      isRecurring: false,
      confidence: 0.95,
      deliveryFee: 48,
    },
    {
      merchant: "Third Wave Coffee (OMR)",
      amount: 295,
      category: "Food & Delivery",
      date: daysAgoISO(11),
      paymentMethod: "UPI (GPay)",
      source: "screenshot",
      notes: "Weekend hackathon study cafe",
      items: [{ name: "Iced Sea Salt Mocha", price: 295, qty: 1 }],
      isRecurring: false,
      confidence: 0.97,
      deliveryFee: 0,
    },
    {
      merchant: "Jio Prepaid Recharge",
      amount: 299,
      category: "Subscriptions",
      date: daysAgoISO(12),
      paymentMethod: "UPI (Paytm)",
      source: "sms",
      notes: "28-day 1.5GB/day plan",
      items: [{ name: "Jio ₹299 Monthly Pack", price: 299, qty: 1 }],
      isRecurring: true,
      confidence: 0.99,
      deliveryFee: 0,
    },
    {
      merchant: "Apollo Pharmacy Kelambakkam",
      amount: 145,
      category: "Health & Fitness",
      date: daysAgoISO(13),
      paymentMethod: "Cash",
      source: "manual",
      notes: "Electral & cold tablets",
      items: [{ name: "Basic hostel meds", price: 145, qty: 1 }],
      isRecurring: false,
      deliveryFee: 0,
    },
  ];

  const nowDate = new Date();
  const currentMonthPrefix = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, "0")}`;

  const insertExpense = db.prepare(
    `INSERT INTO expenses (id, account_email, merchant, amount, category, date, payment_method, source, notes, items, is_recurring, confidence, delivery_fee, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  sampleExpenses.forEach((e, idx) => {
    const date = e.date.startsWith(currentMonthPrefix)
      ? e.date
      : `${currentMonthPrefix}-${String(Math.max(1, (idx % Math.max(1, nowDate.getDate())) + 1)).padStart(2, "0")}`;
    insertExpense.run(
      `exp-${crypto.randomUUID().slice(0, 8)}`,
      accountEmail,
      e.merchant,
      e.amount,
      e.category,
      date,
      e.paymentMethod,
      e.source,
      e.notes,
      JSON.stringify(e.items),
      e.isRecurring ? 1 : 0,
      e.confidence ?? null,
      e.deliveryFee ?? 0,
      now
    );
  });

  const sampleSubs: Array<Omit<Subscription, "id" | "createdAt">> = [
    {
      name: "Spotify Premium",
      amount: 119,
      cycle: "monthly",
      nextBillingDate: daysFromNowISO(4),
      category: "Subscriptions",
      status: "active",
      paymentMethod: "UPI (PhonePe)",
      studentTip: `Verify ${accountEmail} via SheerID to switch to Spotify Student for ₹59/mo and save ₹60/mo.`,
      potentialMonthlySaving: 60,
      lastUsedDaysAgo: 0,
    },
    {
      name: "YouTube Premium",
      amount: 149,
      cycle: "monthly",
      nextBillingDate: daysFromNowISO(3),
      category: "Subscriptions",
      status: "active",
      paymentMethod: "UPI (GPay)",
      studentTip: "YouTube Student plan is ₹89/mo via SheerID — saves ₹720/year immediately!",
      potentialMonthlySaving: 60,
      lastUsedDaysAgo: 0,
    },
    {
      name: "Netflix Basic",
      amount: 199,
      cycle: "monthly",
      nextBillingDate: daysFromNowISO(9),
      category: "Subscriptions",
      status: "active",
      paymentMethod: "Card",
      studentTip: "Switch to Mobile ₹149/mo or split Standard plan with hostel roommates.",
      potentialMonthlySaving: 50,
      lastUsedDaysAgo: 14,
    },
    {
      name: "Jio Prepaid (1.5GB/day)",
      amount: 299,
      cycle: "monthly",
      nextBillingDate: daysFromNowISO(16),
      category: "Subscriptions",
      status: "active",
      paymentMethod: "UPI (Paytm)",
      studentTip: "On campus Wi-Fi most of the day? Annual/quarterly 1GB/day plan cuts cost to ~₹215/mo.",
      potentialMonthlySaving: 84,
      lastUsedDaysAgo: 0,
    },
    {
      name: "Google One (100GB)",
      amount: 130,
      cycle: "monthly",
      nextBillingDate: daysFromNowISO(20),
      category: "Subscriptions",
      status: "paused",
      paymentMethod: "Card",
      studentTip: "Use your VIT Google Drive/OneDrive college quota for project backups instead.",
      potentialMonthlySaving: 130,
      lastUsedDaysAgo: 29,
    },
  ];

  const insertSub = db.prepare(
    `INSERT INTO subscriptions (id, account_email, name, amount, cycle, next_billing_date, category, status, payment_method, student_tip, potential_monthly_saving, last_used_days_ago, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  sampleSubs.forEach((s) => {
    insertSub.run(
      `sub-${crypto.randomUUID().slice(0, 8)}`,
      accountEmail,
      s.name,
      s.amount,
      s.cycle,
      s.nextBillingDate,
      s.category,
      s.status,
      s.paymentMethod,
      s.studentTip,
      s.potentialMonthlySaving,
      s.lastUsedDaysAgo ?? null,
      now
    );
  });

  const sampleCommitments: Array<Omit<PlannedCommitment, "id" | "createdAt">> = [
    {
      title: "2-Day Pondicherry Weekend Trip",
      amount: 2200,
      category: "Trip",
      targetDate: daysFromNowISO(10),
      active: true,
      notes: "Bus + shared hostel + food split with 4 friends",
    },
    {
      title: "Club Hackathon & Merch Tee",
      amount: 450,
      category: "Event",
      targetDate: daysFromNowISO(6),
      active: true,
      notes: "VIT Chennai club chapter contribution",
    },
    {
      title: "Lab Printouts & Record Book",
      amount: 250,
      category: "Academics",
      targetDate: daysFromNowISO(14),
      active: true,
      notes: "CAT-2 prep notes and record binding",
    },
  ];

  const insertCommitment = db.prepare(
    `INSERT INTO planned_commitments (id, account_email, title, amount, category, target_date, active, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  sampleCommitments.forEach((c) => {
    insertCommitment.run(
      `plan-${crypto.randomUUID().slice(0, 8)}`,
      accountEmail,
      c.title,
      c.amount,
      c.category,
      c.targetDate,
      c.active ? 1 : 0,
      c.notes,
      now
    );
  });

  const sampleAlts: Array<Omit<AlternativeSuggestion, "id" | "createdAt">> = [
    {
      title: "Walk to Gazebo / North Square vs Swiggy Shawarma",
      category: "Food & Delivery",
      currentHabit: "Ordering shawarma/burgers on Swiggy 4× a month (~₹320/order with fees)",
      currentMonthlyCost: 1280,
      suggestedAlternative: "Pick up fresh shawarma at North Square/Gazebo (₹120) or compare EatSure zero-delivery deals",
      estimatedMonthlyCost: 480,
      monthlySavings: 800,
      difficulty: "easy",
      accepted: true,
      source: "smart-local",
    },
    {
      title: "MTC 515 + EMU Train vs Uber Auto to Tambaram",
      category: "Transport",
      currentHabit: "Taking Uber Auto / Rapido from Gate 1 to Tambaram 2× a month",
      currentMonthlyCost: 590,
      suggestedAlternative: "Take MTC 515/555 from Gate 1 (₹20) and EMU train to Central/Guindy/Airport (₹10)",
      estimatedMonthlyCost: 60,
      monthlySavings: 530,
      difficulty: "easy",
      accepted: false,
      source: "smart-local",
    },
    {
      title: "Upgrade Spotify & YouTube to Student Plans",
      category: "Subscriptions",
      currentHabit: "Paying ₹268/mo combined on regular Individual plans",
      currentMonthlyCost: 268,
      suggestedAlternative: "Verify @vitstudent.ac.in via SheerID: Spotify ₹59 + YouTube ₹89 = ₹148/mo",
      estimatedMonthlyCost: 148,
      monthlySavings: 120,
      difficulty: "switch",
      accepted: true,
      source: "smart-local",
    },
    {
      title: "Batch Hostel Snacks at DMart vs Instamart Fees",
      category: "Groceries",
      currentHabit: "Quick-commerce small orders with ₹39–₹59 handling & delivery fees",
      currentMonthlyCost: 750,
      suggestedAlternative: "Split one monthly Kelambakkam/DMart run for oats, peanut butter & Maggi",
      estimatedMonthlyCost: 520,
      monthlySavings: 230,
      difficulty: "medium",
      accepted: false,
      source: "smart-local",
    },
  ];

  const insertAlt = db.prepare(
    `INSERT INTO alternatives (id, account_email, title, category, current_habit, current_monthly_cost, suggested_alternative, estimated_monthly_cost, monthly_savings, difficulty, accepted, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  sampleAlts.forEach((a) => {
    insertAlt.run(
      `alt-${crypto.randomUUID().slice(0, 8)}`,
      accountEmail,
      a.title,
      a.category,
      a.currentHabit,
      a.currentMonthlyCost,
      a.suggestedAlternative,
      a.estimatedMonthlyCost,
      a.monthlySavings,
      a.difficulty,
      a.accepted ? 1 : 0,
      a.source,
      now
    );
  });

  seedPerksForAccount(db, accountEmail, true);
}

// =====================================
// Account-Scoped Readers
// =====================================
export function getSettings(db: DatabaseSync, accountEmail: string): BudgetSettings {
  let row = db.prepare("SELECT * FROM settings WHERE account_email = ?").get(accountEmail);
  if (!row) {
    const parsed = parseVitEmail(accountEmail);
    if (parsed) {
      ensureAccount(db, parsed, { seedDemoData: false });
      row = db.prepare("SELECT * FROM settings WHERE account_email = ?").get(accountEmail);
    }
  }
  const batchYear = row ? Number(row.batch_year) : 2024;
  const yearInfo = getYearOfStudyInfo(batchYear);
  let categoryLimits = { ...DEFAULT_CATEGORY_LIMITS };
  if (row) {
    try {
      categoryLimits = {
        ...DEFAULT_CATEGORY_LIMITS,
        ...(JSON.parse(String(row.category_limits)) as Record<ExpenseCategory, number>),
      };
    } catch {
      // default
    }
  }
  return {
    id: 1,
    studentName: row ? String(row.student_name) : "Student",
    vitEmail: accountEmail,
    batchYear,
    yearOfStudyLabel: yearInfo.yearLabel,
    campus: row ? String(row.campus) : "VIT Chennai",
    currency: row ? (String(row.currency) as BudgetSettings["currency"]) : "INR",
    monthlyBudget: row ? Number(row.monthly_budget) : 10000,
    emergencyBuffer: row ? Number(row.emergency_buffer) : 3000,
    emergencyBufferTarget: row ? Number(row.emergency_buffer_target) : 5000,
    categoryLimits,
    updatedAt: row ? String(row.updated_at) : new Date().toISOString(),
  };
}

export function listExpenses(db: DatabaseSync, accountEmail: string): Expense[] {
  const rows = db
    .prepare("SELECT * FROM expenses WHERE account_email = ? ORDER BY date DESC, created_at DESC")
    .all(accountEmail);
  return rows.map(mapExpenseRow);
}

export function mapExpenseRow(row: Record<string, unknown>): Expense {
  let items = [];
  try {
    items = JSON.parse(String(row.items || "[]"));
  } catch {
    items = [];
  }
  return {
    id: String(row.id),
    merchant: String(row.merchant),
    amount: Number(row.amount),
    category: String(row.category) as ExpenseCategory,
    date: String(row.date),
    paymentMethod: String(row.payment_method) as Expense["paymentMethod"],
    source: String(row.source) as Expense["source"],
    notes: String(row.notes || ""),
    items,
    isRecurring: Boolean(row.is_recurring),
    confidence:
      row.confidence === null || row.confidence === undefined ? undefined : Number(row.confidence),
    deliveryFee: Number(row.delivery_fee || 0),
    createdAt: String(row.created_at),
  };
}

export function listSubscriptions(db: DatabaseSync, accountEmail: string): Subscription[] {
  const rows = db
    .prepare("SELECT * FROM subscriptions WHERE account_email = ? ORDER BY next_billing_date ASC")
    .all(accountEmail);
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    amount: Number(row.amount),
    cycle: String(row.cycle) as Subscription["cycle"],
    nextBillingDate: String(row.next_billing_date),
    category: String(row.category) as ExpenseCategory,
    status: String(row.status) as Subscription["status"],
    paymentMethod: String(row.payment_method) as Subscription["paymentMethod"],
    studentTip: String(row.student_tip || ""),
    potentialMonthlySaving: Number(row.potential_monthly_saving || 0),
    lastUsedDaysAgo:
      row.last_used_days_ago === null || row.last_used_days_ago === undefined
        ? undefined
        : Number(row.last_used_days_ago),
    createdAt: String(row.created_at),
  }));
}

export function listPlannedCommitments(
  db: DatabaseSync,
  accountEmail: string
): PlannedCommitment[] {
  const rows = db
    .prepare(
      "SELECT * FROM planned_commitments WHERE account_email = ? ORDER BY active DESC, target_date ASC"
    )
    .all(accountEmail);
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    amount: Number(row.amount),
    category: String(row.category) as PlannedCommitment["category"],
    targetDate: String(row.target_date),
    active: Boolean(row.active),
    notes: String(row.notes || ""),
    createdAt: String(row.created_at),
  }));
}

export function listAlternatives(db: DatabaseSync, accountEmail: string): AlternativeSuggestion[] {
  const rows = db
    .prepare(
      "SELECT * FROM alternatives WHERE account_email = ? ORDER BY accepted DESC, monthly_savings DESC"
    )
    .all(accountEmail);
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    category: String(row.category) as ExpenseCategory,
    currentHabit: String(row.current_habit),
    currentMonthlyCost: Number(row.current_monthly_cost),
    suggestedAlternative: String(row.suggested_alternative),
    estimatedMonthlyCost: Number(row.estimated_monthly_cost),
    monthlySavings: Number(row.monthly_savings),
    difficulty: String(row.difficulty) as AlternativeSuggestion["difficulty"],
    accepted: Boolean(row.accepted),
    source: String(row.source) as AlternativeSuggestion["source"],
    createdAt: String(row.created_at),
  }));
}

export function listStudentPerks(db: DatabaseSync, accountEmail: string): StudentPerk[] {
  let rows = db
    .prepare(
      "SELECT * FROM student_perks WHERE account_email = ? ORDER BY claimed ASC, estimated_annual_saving DESC"
    )
    .all(accountEmail);
  if (rows.length === 0) {
    seedPerksForAccount(db, accountEmail, false);
    rows = db
      .prepare(
        "SELECT * FROM student_perks WHERE account_email = ? ORDER BY claimed ASC, estimated_annual_saving DESC"
      )
      .all(accountEmail);
  }
  return rows.map((row) => ({
    id: String(row.perk_id),
    title: String(row.title),
    provider: String(row.provider),
    category: String(row.category) as StudentPerk["category"],
    regularMonthlyValue: Number(row.regular_monthly_value),
    studentPriceText: String(row.student_price_text),
    estimatedAnnualSaving: Number(row.estimated_annual_saving),
    howToClaim: String(row.how_to_claim),
    requiresVitEmail: Boolean(row.requires_vit_email),
    link: String(row.link),
    claimed: Boolean(row.claimed),
  }));
}
