import { GoogleGenAI } from "@google/genai";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "./constants";
import { todayISO } from "./format";
import {
  AlternativeSuggestion,
  BillingCycle,
  Expense,
  ExpenseCategory,
  ParsedReceiptResult,
  PaymentMethod,
  Subscription,
  TransitComparison,
} from "./types";

function getClient(): { ai: GoogleGenAI; model: string } | null {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  return { ai: new GoogleGenAI({ apiKey }), model };
}

function stripJsonFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function sanitizeCategory(input: unknown): ExpenseCategory {
  if (typeof input === "string" && EXPENSE_CATEGORIES.includes(input as ExpenseCategory)) {
    return input as ExpenseCategory;
  }
  return "Other";
}

function sanitizePaymentMethod(input: unknown): PaymentMethod {
  if (typeof input === "string" && PAYMENT_METHODS.includes(input as PaymentMethod)) {
    return input as PaymentMethod;
  }
  return "UPI (GPay)";
}

// =====================================
// Smart Offline Demo Parser (Fallback)
// =====================================
export function parseReceiptOffline(rawText: string, fileName?: string): ParsedReceiptResult {
  const text = `${rawText || ""} ${fileName || ""}`.toLowerCase();

  // Extract amount
  const amountPatterns = [
    /(?:total paid|net total|grand total|total|amount|rs\.?|inr|₹)\s*[:\-]?\s*₹?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /₹\s*([\d,]+(?:\.\d{1,2})?)/,
    /paid\s+rs\.?\s*([\d,]+(?:\.\d{1,2})?)/i,
  ];
  let amount = 0;
  for (const pat of amountPatterns) {
    const match = (rawText || "").match(pat);
    if (match?.[1]) {
      const parsed = Number(match[1].replace(/,/g, ""));
      if (!Number.isNaN(parsed) && parsed > 0) {
        amount = Math.round(parsed);
        break;
      }
    }
  }

  let merchant = "Local Merchant";
  let category: ExpenseCategory = "Other";
  let paymentMethod: PaymentMethod = "UPI (GPay)";
  let isRecurring = false;
  let suggestedBillingCycle: BillingCycle | undefined;
  let deliveryFee = 0;
  let items: ParsedReceiptResult["items"] = [];
  let alternatives: ParsedReceiptResult["alternatives"] = [];

  if (text.includes("phonepe")) paymentMethod = "UPI (PhonePe)";
  else if (text.includes("paytm")) paymentMethod = "UPI (Paytm)";
  else if (text.includes("debit card") || text.includes("credit card") || text.includes("card")) {
    paymentMethod = "Card";
  } else if (text.includes("cash")) paymentMethod = "Cash";

  if (text.includes("swiggy") || text.includes("zomato") || text.includes("shawarma") || text.includes("biryani")) {
    merchant = text.includes("zomato")
      ? "Zomato"
      : text.includes("shawarma")
        ? "Swiggy - Al-Arabian Shawarma"
        : "Swiggy";
    category = "Food & Delivery";
    if (!amount) amount = 342;
    deliveryFee = 48;
    items = [
      { name: "Main Meal / Roll", price: Math.max(80, amount - 88), qty: 1 },
      { name: "Delivery + Platform + Packaging", price: Math.min(88, Math.round(amount * 0.22)), qty: 1 },
    ];
    alternatives = [
      {
        title: "Grab Shawarma / Meal inside VIT Chennai Gazebo",
        currentCost: amount,
        suggestedAlternative: "Regular Chicken Shawarma Roll at Gazebo Stall costs ₹90 (verified menu, zero delivery/platform fees)",
        estimatedCost: 90,
        savingsPerOrderOrMonth: Math.max(0, amount - 90),
      },
      {
        title: "Check EatSure / Magicpin ONDC",
        currentCost: amount,
        suggestedAlternative: "EatSure often removes delivery fees & Magicpin cuts ~₹45 with ONDC coupons",
        estimatedCost: Math.max(140, amount - 75),
        savingsPerOrderOrMonth: 75,
      },
    ];
  } else if (text.includes("gazebo") || text.includes("north square") || text.includes("ab1") || text.includes("coffee")) {
    merchant = text.includes("gazebo")
      ? "Gazebo Food Court (VIT)"
      : text.includes("third wave")
        ? "Third Wave Coffee"
        : "Campus Cafe";
    category = text.includes("third wave") ? "Food & Delivery" : "Campus Snacks";
    if (!amount) amount = 160;
    items = [{ name: "Cold Coffee & Snack", price: amount, qty: 1 }];
    alternatives = [
      {
        title: "Campus Filter Coffee / Tea Break",
        currentCost: amount,
        suggestedAlternative: "Switch café iced coffee to AB1/Gazebo regular coffee (₹30–₹50)",
        estimatedCost: 45,
        savingsPerOrderOrMonth: Math.max(0, amount - 45),
      },
    ];
  } else if (text.includes("uber") || text.includes("ola") || text.includes("rapido") || text.includes("tambaram")) {
    merchant = text.includes("rapido") ? "Rapido Bike" : text.includes("ola") ? "Ola Ride" : "Uber Auto";
    category = "Transport";
    if (!amount) amount = 295;
    items = [{ name: "VIT Gate 1 Ride", price: amount, qty: 1 }];
    alternatives = [
      {
        title: "MTC 515 / 555 Bus from Gate 1",
        currentCost: amount,
        suggestedAlternative: "Board MTC 515 right outside VIT Main Gate toward Vandalur/Tambaram",
        estimatedCost: 20,
        savingsPerOrderOrMonth: Math.max(0, amount - 20),
      },
      {
        title: "Share Auto + Suburban Train",
        currentCost: amount,
        suggestedAlternative: "Share auto to Vandalur Station (₹20) + EMU Train to Tambaram/Central/Airport (₹10)",
        estimatedCost: 30,
        savingsPerOrderOrMonth: Math.max(0, amount - 30),
      },
    ];
  } else if (
    text.includes("spotify") ||
    text.includes("youtube") ||
    text.includes("netflix") ||
    text.includes("autopay") ||
    text.includes("jio")
  ) {
    merchant = text.includes("spotify")
      ? "Spotify India"
      : text.includes("youtube")
        ? "YouTube Premium"
        : text.includes("netflix")
          ? "Netflix"
          : text.includes("jio")
            ? "Jio Recharge"
            : "Subscription AutoPay";
    category = "Subscriptions";
    if (!amount) amount = 119;
    isRecurring = true;
    suggestedBillingCycle = "monthly";
    items = [{ name: `${merchant} Recurring Plan`, price: amount, qty: 1 }];
    alternatives = [
      {
        title: "Switch to Student Plan with VIT Email",
        currentCost: amount,
        suggestedAlternative: merchant.includes("Spotify")
          ? "Spotify Student Plan costs ₹59/mo with SheerID verification"
          : merchant.includes("YouTube")
            ? "YouTube Student Plan costs ₹89/mo with college ID"
            : "Check annual/student/shared roommate tiers to cut recurring cost 30–50%",
        estimatedCost: Math.round(amount * 0.5),
        savingsPerOrderOrMonth: Math.round(amount * 0.5),
      },
    ];
  } else if (text.includes("dmart") || text.includes("instamart") || text.includes("blinkit") || text.includes("grocery")) {
    merchant = text.includes("instamart")
      ? "Swiggy Instamart"
      : text.includes("blinkit")
        ? "Blinkit"
        : "DMart";
    category = "Groceries";
    if (!amount) amount = 450;
    deliveryFee = text.includes("instamart") || text.includes("blinkit") ? 39 : 0;
    items = [{ name: "Hostel Groceries & Snacks", price: amount, qty: 1 }];
    alternatives = [
      {
        title: "Monthly Kelambakkam / DMart Bulk Run",
        currentCost: amount,
        suggestedAlternative: "Batch Maggi, oats, and peanut butter in one trip to dodge quick-commerce fees",
        estimatedCost: Math.round(amount * 0.8),
        savingsPerOrderOrMonth: Math.round(amount * 0.2),
      },
    ];
  } else {
    if (!amount) amount = 220;
    items = [{ name: "Extracted Purchase", price: amount, qty: 1 }];
    alternatives = [
      {
        title: "Track in Daily Safe-to-Spend",
        currentCost: amount,
        suggestedAlternative: "Verify category and check if this belongs in Planned Commitments instead of impulse spend",
        estimatedCost: amount,
        savingsPerOrderOrMonth: 0,
      },
    ];
  }

  // Extract simple line items when present
  const lineMatches = (rawText || "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /\d+\s*x\s+.+₹\s*\d+/i.test(l));
  if (lineMatches.length > 0) {
    items = lineMatches.map((line) => {
      const m = line.match(/(\d+)\s*x\s+(.+?)\s+₹\s*([\d,]+(?:\.\d{1,2})?)/i);
      return m
        ? { qty: Number(m[1]), name: m[2].trim(), price: Number(m[3].replace(/,/g, "")) }
        : { name: line, price: 0, qty: 1 };
    });
  }

  return {
    merchant,
    amount,
    date: todayISO(),
    category,
    paymentMethod,
    items,
    notes: rawText ? `Parsed from ${fileName || "pasted text"}` : `Sample parsed from ${fileName || "uploaded image"}`,
    isRecurring,
    suggestedBillingCycle,
    deliveryFee,
    confidence: rawText ? 0.91 : 0.72,
    alternatives,
    parserMode: "smart-local",
    modelUsed: "smart-local-demo",
    warning:
      "Running in offline Smart Demo mode. Add GEMINI_API_KEY in .env.local to enable live Gemini multimodal OCR on real photos.",
  };
}

// =====================================
// Live Gemini Vision & Text Parser
// =====================================
export async function parseReceiptWithAI(params: {
  rawText?: string;
  imageBase64?: string;
  mimeType?: string;
  fileName?: string;
}): Promise<ParsedReceiptResult> {
  const client = getClient();
  if (!client) {
    return parseReceiptOffline(params.rawText || "", params.fileName);
  }

  const prompt = `You are an expert Indian student expense tracker AI for VIT Chennai students (currency INR ₹).
Analyze the attached receipt/UPI screenshot (GPay, PhonePe, Paytm, Swiggy, Zomato, EatSure, Uber, MTC) or text.
Extract structured JSON ONLY (no markdown fences) with these exact keys:
{
  "merchant": string,
  "amount": number,
  "date": "YYYY-MM-DD (default ${todayISO()} if missing)",
  "category": one of ${JSON.stringify(EXPENSE_CATEGORIES)},
  "paymentMethod": one of ${JSON.stringify(PAYMENT_METHODS)},
  "items": [{"name": string, "price": number, "qty": number}],
  "notes": string,
  "isRecurring": boolean,
  "suggestedBillingCycle": "monthly" | "quarterly" | "yearly" | null,
  "deliveryFee": number (0 if none; include delivery + platform fee if shown),
  "confidence": number between 0 and 1,
  "alternatives": [
    {
      "title": string,
      "currentCost": number,
      "suggestedAlternative": string (practical VIT Chennai / Indian student cheaper swap),
      "estimatedCost": number,
      "savingsPerOrderOrMonth": number
    }
  ]
}
${params.rawText ? `\nReceipt / SMS Text:\n${params.rawText}` : ""}`;

  try {
    const parts: Array<string | { inlineData: { data: string; mimeType: string } }> = [prompt];
    if (params.imageBase64 && params.mimeType) {
      parts.push({
        inlineData: {
          data: params.imageBase64,
          mimeType: params.mimeType,
        },
      });
    }

    const response = await client.ai.models.generateContent({
      model: client.model,
      contents: parts,
    });

    const text = stripJsonFence(response.text || "");
    const parsed = JSON.parse(text) as Record<string, unknown>;

    return {
      merchant: String(parsed.merchant || "Unknown Merchant"),
      amount: Math.max(0, Math.round(Number(parsed.amount || 0))),
      date: typeof parsed.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)
        ? parsed.date
        : todayISO(),
      category: sanitizeCategory(parsed.category),
      paymentMethod: sanitizePaymentMethod(parsed.paymentMethod),
      items: Array.isArray(parsed.items)
        ? parsed.items.map((it) => ({
            name: String((it as Record<string, unknown>).name || "Item"),
            price: Number((it as Record<string, unknown>).price || 0),
            qty: Number((it as Record<string, unknown>).qty || 1),
          }))
        : [],
      notes: String(parsed.notes || ""),
      isRecurring: Boolean(parsed.isRecurring),
      suggestedBillingCycle:
        parsed.suggestedBillingCycle === "monthly" ||
        parsed.suggestedBillingCycle === "quarterly" ||
        parsed.suggestedBillingCycle === "yearly"
          ? parsed.suggestedBillingCycle
          : undefined,
      deliveryFee: Math.max(0, Math.round(Number(parsed.deliveryFee || 0))),
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence ?? 0.9))),
      alternatives: Array.isArray(parsed.alternatives)
        ? parsed.alternatives.slice(0, 3).map((a) => {
            const obj = a as Record<string, unknown>;
            return {
              title: String(obj.title || "Cheaper swap"),
              currentCost: Number(obj.currentCost || 0),
              suggestedAlternative: String(obj.suggestedAlternative || ""),
              estimatedCost: Number(obj.estimatedCost || 0),
              savingsPerOrderOrMonth: Math.max(0, Number(obj.savingsPerOrderOrMonth || 0)),
            };
          })
        : [],
      parserMode: "gemini",
      modelUsed: client.model,
    };
  } catch (err) {
    console.error("Gemini receipt parsing error:", err);
    const fallback = parseReceiptOffline(params.rawText || "", params.fileName);
    return {
      ...fallback,
      warning:
        "Live Gemini Vision could not complete this request. Fell back safely to the Smart Local parser.",
    };
  }
}

// =====================================
// Gemini Dynamic Savings Plan Generator
// =====================================
export async function generateAISavingsPlan(
  expenses: Expense[],
  subscriptions: Subscription[]
): Promise<{ mode: "gemini" | "smart-local"; suggestions: Omit<AlternativeSuggestion, "id" | "createdAt" | "accepted">[] }> {
  const client = getClient();
  if (!client) {
    return {
      mode: "smart-local",
      suggestions: buildSmartLocalPlan(expenses, subscriptions),
    };
  }

  const summary = {
    topExpenses: expenses.slice(0, 20).map((e) => ({
      merchant: e.merchant,
      amount: e.amount,
      category: e.category,
      deliveryFee: e.deliveryFee || 0,
    })),
    subscriptions: subscriptions.map((s) => ({
      name: s.name,
      amount: s.amount,
      cycle: s.cycle,
      status: s.status,
    })),
  };

  try {
    const response = await client.ai.models.generateContent({
      model: client.model,
      contents: `You are a frugal finance coach for VIT Chennai hostel students (hostel & mess fee already paid annually — never mention rent/mess savings).
Analyze this student's actual spending and return JSON array ONLY (4 concrete suggestions):
[
  {
    "title": string,
    "category": one of ${JSON.stringify(EXPENSE_CATEGORIES)},
    "currentHabit": string,
    "currentMonthlyCost": number,
    "suggestedAlternative": string (include VIT Chennai spots like Gazebo/North Square/MTC 515/EMU train/SheerID student plans where relevant),
    "estimatedMonthlyCost": number,
    "monthlySavings": number,
    "difficulty": "easy" | "medium" | "switch"
  }
]
Data: ${JSON.stringify(summary)}`,
    });

    const parsed = JSON.parse(stripJsonFence(response.text || "[]"));
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("Empty array returned");
    }

    return {
      mode: "gemini",
      suggestions: parsed.slice(0, 5).map((item) => {
        const obj = item as Record<string, unknown>;
        const current = Math.max(0, Math.round(Number(obj.currentMonthlyCost || 0)));
        const est = Math.max(0, Math.round(Number(obj.estimatedMonthlyCost || 0)));
        return {
          title: String(obj.title || "Smart Student Swap"),
          category: sanitizeCategory(obj.category),
          currentHabit: String(obj.currentHabit || ""),
          currentMonthlyCost: current,
          suggestedAlternative: String(obj.suggestedAlternative || ""),
          estimatedMonthlyCost: est,
          monthlySavings: Math.max(0, Math.round(Number(obj.monthlySavings ?? current - est))),
          difficulty:
            obj.difficulty === "medium" || obj.difficulty === "switch" ? obj.difficulty : "easy",
          source: "gemini",
        };
      }),
    };
  } catch {
    return {
      mode: "smart-local",
      suggestions: buildSmartLocalPlan(expenses, subscriptions),
    };
  }
}

function buildSmartLocalPlan(
  expenses: Expense[],
  subscriptions: Subscription[]
): Omit<AlternativeSuggestion, "id" | "createdAt" | "accepted">[] {
  const deliveryFees = expenses.reduce((s, e) => s + (e.deliveryFee || 0), 0);
  const foodOrders = expenses.filter((e) => e.category === "Food & Delivery");
  const foodTotal = foodOrders.reduce((s, e) => s + e.amount, 0);
  const transportTotal = expenses
    .filter((e) => e.category === "Transport")
    .reduce((s, e) => s + e.amount, 0);
  const subSaving = subscriptions
    .filter((s) => s.status !== "paused")
    .reduce((s, sub) => s + sub.potentialMonthlySaving, 0);

  return [
    {
      title: "Replace 2 Delivery Orders with Campus Food Court",
      category: "Food & Delivery",
      currentHabit: `${foodOrders.length} delivery/cafe orders totaling ₹${Math.round(foodTotal)} (₹${Math.round(deliveryFees)} in fees)`,
      currentMonthlyCost: Math.max(600, Math.round(foodTotal)),
      suggestedAlternative: "Compare Shawarma/Biryani across EatSure (zero delivery) & North Square/Gazebo stalls",
      estimatedMonthlyCost: Math.max(250, Math.round(foodTotal * 0.55)),
      monthlySavings: Math.max(250, Math.round(foodTotal * 0.45)),
      difficulty: "easy",
      source: "smart-local",
    },
    {
      title: "Swap Gate 1 Cabs/Autos for MTC 515 + EMU",
      category: "Transport",
      currentHabit: `Spending ~₹${Math.round(transportTotal || 350)} on autos/cabs from Kelambakkam–Vandalur Rd`,
      currentMonthlyCost: Math.max(300, Math.round(transportTotal)),
      suggestedAlternative: "Use MTC 515/555 (₹20) + Suburban train (₹10) for Tambaram, Central, Guindy & Airport",
      estimatedMonthlyCost: 90,
      monthlySavings: Math.max(210, Math.round(transportTotal - 90)),
      difficulty: "easy",
      source: "smart-local",
    },
    {
      title: "Activate VIT Student Pricing on Subscriptions",
      category: "Subscriptions",
      currentHabit: "One or more recurring plans are still on full regular pricing",
      currentMonthlyCost: 560,
      suggestedAlternative: "Use SheerID + @vitstudent.ac.in for Spotify (₹59), YouTube (₹89) & free OneDrive/Notion",
      estimatedMonthlyCost: Math.max(180, 560 - (subSaving || 150)),
      monthlySavings: Math.max(120, subSaving || 150),
      difficulty: "switch",
      source: "smart-local",
    },
    {
      title: "Set a 1-Trip-Per-Month Snack Bulk Habit",
      category: "Groceries",
      currentHabit: "Small Instamart/Blinkit midnight restocks trigger ₹39–₹59 fees per order",
      currentMonthlyCost: 700,
      suggestedAlternative: "Pool with roommates once a month for oats, Maggi, peanut butter & coffee sachets",
      estimatedMonthlyCost: 480,
      monthlySavings: 220,
      difficulty: "medium",
      source: "smart-local",
    },
  ];
}

// =====================================
// Gemini Custom Chennai Transit Helper
// =====================================
export async function estimateCustomTransitWithAI(
  origin: string,
  destination: string
): Promise<TransitComparison | null> {
  const client = getClient();
  if (!client) return null;

  try {
    const response = await client.ai.models.generateContent({
      model: client.model,
      contents: `Give realistic budget public transit & ride estimates in INR from "${origin}" to "${destination}" in Chennai, India for a VIT Chennai college student.
Return JSON ONLY:
{
  "distanceKm": number,
  "tip": string,
  "options": [
    {
      "id": string,
      "mode": "MTC Bus" | "Suburban Train" | "Chennai Metro" | "Share Auto" | "Rapido Bike" | "Auto" | "Uber / Ola Cab",
      "routeLabel": string,
      "fareMin": number,
      "fareMax": number,
      "estimatedFare": number,
      "durationMins": number,
      "transfers": number,
      "comfort": "Budget" | "Moderate" | "High",
      "steps": [string]
    }
  ]
}`,
    });

    const parsed = JSON.parse(stripJsonFence(response.text || "{}"));
    if (!Array.isArray(parsed.options) || parsed.options.length === 0) return null;
    const rawOptions = parsed.options as Array<Record<string, unknown>>;
    const cabFare = Math.max(...rawOptions.map((o) => Number(o.estimatedFare || 0)), 100);
    const minFare = Math.min(...rawOptions.map((o) => Number(o.estimatedFare || 9999)));

    return {
      origin,
      destination,
      distanceKm: Number(parsed.distanceKm || 15),
      tip: String(parsed.tip || "Public bus + EMU train is usually 80–90% cheaper than direct cabs from VIT Chennai."),
      mode: "gemini",
      options: rawOptions
        .map((o, idx) => {
          const fare = Math.round(Number(o.estimatedFare || 50));
          return {
            id: String(o.id || `ai-${idx}`),
            mode: String(o.mode || "MTC Bus") as TransitComparison["options"][number]["mode"],
            routeLabel: String(o.routeLabel || ""),
            fareMin: Math.round(Number(o.fareMin || fare)),
            fareMax: Math.round(Number(o.fareMax || fare)),
            estimatedFare: fare,
            durationMins: Math.round(Number(o.durationMins || 45)),
            transfers: Math.round(Number(o.transfers || 0)),
            comfort: (o.comfort === "High" || o.comfort === "Moderate" ? o.comfort : "Budget") as "Budget" | "Moderate" | "High",
            steps: Array.isArray(o.steps) ? o.steps.map(String) : [],
            savingVsCab: Math.max(0, cabFare - fare),
            badge: fare === minFare ? ("Cheapest" as const) : undefined,
          };
        })
        .sort((a, b) => a.estimatedFare - b.estimatedFare),
    };
  } catch {
    return null;
  }
}
