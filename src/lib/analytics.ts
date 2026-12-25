import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from "./constants";
import {
  getDb,
  getSettings,
  listAlternatives,
  listExpenses,
  listPlannedCommitments,
  listStudentPerks,
  listSubscriptions,
} from "./db";
import { daysAgoISO, daysUntil, getMonthBounds, normalizeMonthlyCost, todayISO } from "./format";
import {
  DashboardSummary,
  Expense,
  ExpenseCategory,
  SafeToSpendBreakdown,
  Subscription,
  WrappedSummary,
} from "./types";

function getAiStatus() {
  const key = (process.env.GEMINI_API_KEY || "").trim();
  return {
    geminiConfigured: key.length > 0,
    model: (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
  };
}

function isSubscriptionAlreadyPaidThisMonth(sub: Subscription, monthExpenses: Expense[]): boolean {
  const subKey = sub.name.toLowerCase().split(" ")[0];
  return monthExpenses.some((e) => {
    if (e.category === "Subscriptions" && Math.abs(e.amount - sub.amount) <= 5) {
      return true;
    }
    return subKey.length >= 3 && e.merchant.toLowerCase().includes(subKey);
  });
}

export function computeSafeToSpend(accountEmail: string): SafeToSpendBreakdown {
  const db = getDb();
  const settings = getSettings(db, accountEmail);
  const expenses = listExpenses(db, accountEmail);
  const subscriptions = listSubscriptions(db, accountEmail);
  const commitments = listPlannedCommitments(db, accountEmail);
  const alternatives = listAlternatives(db, accountEmail);

  const bounds = getMonthBounds();
  const today = todayISO();

  const monthExpenses = expenses.filter((e) => e.date >= bounds.start && e.date <= bounds.end);
  const monthSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const spentToday = monthExpenses
    .filter((e) => e.date === today)
    .reduce((sum, e) => sum + e.amount, 0);

  const activeSubs = subscriptions.filter((s) => s.status === "active" || s.status === "cancel_soon");
  const totalActiveSubscriptionsMonthly = Math.round(
    activeSubs.reduce((sum, s) => sum + normalizeMonthlyCost(s.amount, s.cycle), 0)
  );

  const remainingSubscriptionsThisMonth = 0;

  const activeCommitmentsList = commitments.filter((c) => c.active);
  const activePlannedCommitments = Math.round(
    activeCommitmentsList.reduce((sum, c) => sum + c.amount, 0)
  );

  // EXACT USER FORMULA (NO hostel/mess fee, emergency buffer kept separate!):
  // Daily Safe-to-Spend = (Monthly Budget - Remaining Subscriptions - Planned Trips/Commitments - Spent So Far) / Days Left in Month
  const spendableRemaining =
    settings.monthlyBudget -
    remainingSubscriptionsThisMonth -
    activePlannedCommitments -
    monthSpent;

  const dailySafeLimit = Math.max(0, Math.round(spendableRemaining / bounds.daysLeftIncludingToday));
  const remainingToday = Math.round(dailySafeLimit - spentToday);

  const avgDailySoFar = bounds.dayOfMonth > 0 ? monthSpent / bounds.dayOfMonth : 0;
  const projectedMonthEndSpend = Math.round(
    avgDailySoFar * bounds.daysInMonth + remainingSubscriptionsThisMonth + activePlannedCommitments
  );

  const projectedSavingsFromAcceptedTips = Math.round(
    alternatives.filter((a) => a.accepted).reduce((sum, a) => sum + a.monthlySavings, 0)
  );

  let status: SafeToSpendBreakdown["status"] = "safe";
  const spendablePool =
    settings.monthlyBudget - remainingSubscriptionsThisMonth - activePlannedCommitments;
  if (spendableRemaining <= 0 || dailySafeLimit < 60 || (spendablePool > 0 && monthSpent > spendablePool * 0.92)) {
    status = "danger";
  } else if (dailySafeLimit < 150 || spentToday > dailySafeLimit) {
    status = "caution";
  }

  return {
    monthlyBudget: settings.monthlyBudget,
    emergencyBuffer: settings.emergencyBuffer,
    emergencyBufferTarget: settings.emergencyBufferTarget,
    monthSpent: Math.round(monthSpent),
    remainingSubscriptionsThisMonth,
    totalActiveSubscriptionsMonthly,
    activePlannedCommitments,
    plannedCommitmentsList: activeCommitmentsList,
    spendableRemaining: Math.round(spendableRemaining),
    daysLeftInMonth: bounds.daysLeftIncludingToday,
    daysElapsedInMonth: bounds.dayOfMonth,
    dailySafeLimit,
    spentToday: Math.round(spentToday),
    remainingToday,
    projectedMonthEndSpend,
    projectedSavingsFromAcceptedTips,
    status,
  };
}

export function buildDashboardSummary(accountEmail: string): DashboardSummary {
  const db = getDb();
  const settings = getSettings(db, accountEmail);
  const expenses = listExpenses(db, accountEmail);
  const subscriptions = listSubscriptions(db, accountEmail);
  const alternatives = listAlternatives(db, accountEmail);
  const perks = listStudentPerks(db, accountEmail);
  const safeToSpend = computeSafeToSpend(accountEmail);

  const bounds = getMonthBounds();
  const weekStart = daysAgoISO(6);

  const monthExpenses = expenses.filter((e) => e.date >= bounds.start && e.date <= bounds.end);
  const lastWeekSpent = Math.round(
    expenses.filter((e) => e.date >= weekStart).reduce((sum, e) => sum + e.amount, 0)
  );
  const deliveryFeesMonth = Math.round(
    monthExpenses.reduce((sum, e) => sum + (e.deliveryFee || 0), 0)
  );

  const activeSubs = subscriptions.filter((s) => s.status !== "paused");
  const monthlySubscriptionsTotal = Math.round(
    activeSubs.reduce((sum, s) => sum + normalizeMonthlyCost(s.amount, s.cycle), 0)
  );

  const categoryMap = new Map<ExpenseCategory, number>();
  EXPENSE_CATEGORIES.forEach((c) => categoryMap.set(c, 0));
  monthExpenses.forEach((e) => {
    categoryMap.set(e.category, (categoryMap.get(e.category) || 0) + e.amount);
  });

  const categoryBreakdown = EXPENSE_CATEGORIES.map((category) => {
    const spent = Math.round(categoryMap.get(category) || 0);
    const limit = settings.categoryLimits[category] || 1000;
    const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    return {
      category,
      spent,
      limit,
      percentage,
      color: CATEGORY_COLORS[category],
    };
  })
    .filter((item) => item.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  // 14-day daily trend
  const dailyTrend: DashboardSummary["dailyTrend"] = [];
  for (let i = 13; i >= 0; i--) {
    const iso = daysAgoISO(i);
    const spent = Math.round(
      expenses.filter((e) => e.date === iso).reduce((sum, e) => sum + e.amount, 0)
    );
    const [, m, d] = iso.split("-").map(Number);
    const dateObj = new Date(new Date().getFullYear(), (m || 1) - 1, d || 1);
    const label = dateObj.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    dailyTrend.push({
      date: iso,
      label,
      spent,
      safeLimit: safeToSpend.dailySafeLimit,
    });
  }

  const upcomingRenewals = subscriptions
    .filter((s) => s.status !== "paused")
    .filter((s) => daysUntil(s.nextBillingDate) <= 14)
    .sort((a, b) => daysUntil(a.nextBillingDate) - daysUntil(b.nextBillingDate))
    .slice(0, 4);

  const claimedPerks = perks.filter((p) => p.claimed);

  return {
    settings,
    safeToSpend,
    totals: {
      monthSpent: safeToSpend.monthSpent,
      lastWeekSpent,
      deliveryFeesMonth,
      transactionCount: monthExpenses.length,
      activeSubscriptionsCount: activeSubs.length,
      monthlySubscriptionsTotal,
      yearlySubscriptionsTotal: monthlySubscriptionsTotal * 12,
      plannedCommitmentsTotal: safeToSpend.activePlannedCommitments,
      acceptedMonthlySavings: safeToSpend.projectedSavingsFromAcceptedTips,
      totalPotentialMonthlySavings: Math.round(
        alternatives.reduce((sum, a) => sum + a.monthlySavings, 0)
      ),
      claimedPerksAnnualValue: claimedPerks.reduce((sum, p) => sum + p.estimatedAnnualSaving, 0),
      claimedPerksCount: claimedPerks.length,
      totalPerksCount: perks.length,
    },
    categoryBreakdown,
    dailyTrend,
    upcomingRenewals,
    recentExpenses: expenses.slice(0, 6),
    topSuggestions: alternatives.slice(0, 3),
    aiMode: getAiStatus(),
  };
}

export function buildWrappedSummary(accountEmail: string): WrappedSummary {
  const db = getDb();
  const settings = getSettings(db, accountEmail);
  const expenses = listExpenses(db, accountEmail);
  const subscriptions = listSubscriptions(db, accountEmail);
  const alternatives = listAlternatives(db, accountEmail);
  const perks = listStudentPerks(db, accountEmail);
  const safeToSpend = computeSafeToSpend(accountEmail);

  const bounds = getMonthBounds();
  const monthExpenses = expenses.filter((e) => e.date >= bounds.start && e.date <= bounds.end);
  const totalSpent = Math.round(monthExpenses.reduce((sum, e) => sum + e.amount, 0));

  const monthLabel = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  // Merchant aggregation
  const merchantTotals = new Map<string, { spent: number; count: number }>();
  monthExpenses.forEach((e) => {
    const cleanName = e.merchant.split(" - ")[0].trim();
    const prev = merchantTotals.get(cleanName) || { spent: 0, count: 0 };
    merchantTotals.set(cleanName, { spent: prev.spent + e.amount, count: prev.count + 1 });
  });
  let topMerchant = { name: "No orders yet", spent: 0, count: 0 };
  merchantTotals.forEach((val, key) => {
    if (val.spent > topMerchant.spent) {
      topMerchant = { name: key, spent: Math.round(val.spent), count: val.count };
    }
  });

  // Category aggregation
  const catTotals = new Map<ExpenseCategory, number>();
  monthExpenses.forEach((e) => {
    catTotals.set(e.category, (catTotals.get(e.category) || 0) + e.amount);
  });
  const topCategories = Array.from(catTotals.entries())
    .map(([category, spent]) => ({
      category,
      spent: Math.round(spent),
      color: CATEGORY_COLORS[category],
      pct: totalSpent > 0 ? Math.round((spent / totalSpent) * 100) : 0,
    }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);

  const topCategory = topCategories[0] || {
    category: "Food & Delivery" as ExpenseCategory,
    spent: 0,
    color: CATEGORY_COLORS["Food & Delivery"],
  };

  const deliveryFeesPaid = Math.round(
    monthExpenses.reduce((sum, e) => sum + (e.deliveryFee || 0), 0)
  );
  const foodSpent = catTotals.get("Food & Delivery") || 0;
  const transportSpent = catTotals.get("Transport") || 0;
  const activeSubs = subscriptions.filter((s) => s.status !== "paused");
  const studentPlanSavingsPotential = Math.round(
    activeSubs.reduce((sum, s) => sum + s.potentialMonthlySaving, 0)
  );

  // Determine fun VIT Chennai student persona!
  let personaTitle = "Balanced Budget Architect";
  let personaEmoji = "🎯";
  let personaBlurb = "You keep your pocket money, trips, and emergency fund cleanly balanced all semester.";

  if (deliveryFeesPaid >= 150 || foodSpent >= settings.monthlyBudget * 0.35) {
    personaTitle = "Midnight Shawarma Connoisseur";
    personaEmoji = "🌯";
    personaBlurb = "Late-night Gate 1 cravings love you — walking to Gazebo or comparing EatSure can unlock serious extra cash.";
  } else if (safeToSpend.status === "safe" && settings.emergencyBuffer >= settings.emergencyBufferTarget * 0.5) {
    personaTitle = "Campus Finance Wizard";
    personaEmoji = "⚡";
    personaBlurb = "Safe-to-spend under control, Emergency Buffer locked tight, and ready for the Pondy weekend trip!";
  } else if (transportSpent >= 400) {
    personaTitle = "Weekend Chennai Explorer";
    personaEmoji = "🚆";
    personaBlurb = "You get out of Kelambakkam often! Pairing MTC 515 with EMU trains can save you hundreds every month.";
  }

  // Days under daily limit (within current month elapsed days)
  let streakDaysUnderLimit = 0;
  for (let i = 0; i < Math.min(14, bounds.dayOfMonth); i++) {
    const iso = daysAgoISO(i);
    const daySpend = monthExpenses
      .filter((e) => e.date === iso)
      .reduce((sum, e) => sum + e.amount, 0);
    if (daySpend <= Math.max(150, safeToSpend.dailySafeLimit)) {
      streakDaysUnderLimit++;
    } else if (i > 0) {
      break;
    }
  }

  const biggestRow = monthExpenses.reduce<Expense | null>(
    (max, e) => (!max || e.amount > max.amount ? e : max),
    null
  );

  const claimedPerks = perks.filter((p) => p.claimed);
  const claimedPerksAnnualValue = claimedPerks.reduce((s, p) => s + p.estimatedAnnualSaving, 0);
  const avgDailySpend = bounds.dayOfMonth > 0 ? Math.round(totalSpent / bounds.dayOfMonth) : 0;

  const funFacts = [
    deliveryFeesPaid > 0
      ? `You spent ₹${deliveryFeesPaid} just on delivery, handling & platform fees — enough for ${Math.max(1, Math.floor(deliveryFeesPaid / 90))} plates of North Square Momos.`
      : `Zero delivery fees logged this month — elite hostel discipline!`,
    safeToSpend.emergencyBuffer > 0
      ? `Your separate Emergency Buffer of ₹${safeToSpend.emergencyBuffer.toLocaleString("en-IN")} stayed 100% protected from daily spending.`
      : `Add even ₹500 to your separate Emergency Buffer so surprise expenses never derail your month.`,
    studentPlanSavingsPotential > 0
      ? `Switching your active subscriptions to student plans saves ₹${studentPlanSavingsPotential}/mo (₹${studentPlanSavingsPotential * 12}/year).`
      : `You're already squeezing maximum value out of your student subscriptions!`,
    `Claimed ${claimedPerks.length}/${perks.length} VIT student perks worth ₹${claimedPerksAnnualValue.toLocaleString("en-IN")}/year.`,
  ];

  return {
    monthLabel,
    studentName: settings.studentName,
    vitEmail: settings.vitEmail,
    batchYear: settings.batchYear,
    yearOfStudyLabel: settings.yearOfStudyLabel,
    campus: settings.campus,
    personaTitle,
    personaEmoji,
    personaBlurb,
    totalSpent,
    monthlyBudget: settings.monthlyBudget,
    budgetUtilizationPct:
      settings.monthlyBudget > 0 ? Math.round((totalSpent / settings.monthlyBudget) * 100) : 0,
    emergencyBufferProtected: settings.emergencyBuffer,
    totalTransactions: monthExpenses.length,
    topMerchant,
    topCategory,
    deliveryFeesPaid,
    deliverySavingsIfSwapped: Math.round(deliveryFeesPaid + Math.min(foodSpent * 0.25, 600)),
    subscriptionsMonthly: safeToSpend.totalActiveSubscriptionsMonthly,
    studentPlanSavingsPotential,
    plannedCommitmentsTotal: safeToSpend.activePlannedCommitments,
    claimedPerksCount: claimedPerks.length,
    claimedPerksAnnualValue,
    acceptedTipsMonthlySavings: Math.round(
      alternatives.filter((a) => a.accepted).reduce((sum, a) => sum + a.monthlySavings, 0)
    ),
    streakDaysUnderLimit,
    avgDailySpend,
    dailySafeLimit: safeToSpend.dailySafeLimit,
    biggestExpense: biggestRow
      ? { merchant: biggestRow.merchant, amount: biggestRow.amount, date: biggestRow.date }
      : null,
    topCategories,
    funFacts,
  };
}
