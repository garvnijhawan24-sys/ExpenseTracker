export type ExpenseCategory =
  | "Food & Delivery"
  | "Campus Snacks"
  | "Groceries"
  | "Transport"
  | "Subscriptions"
  | "Study & Books"
  | "Shopping"
  | "Entertainment"
  | "Health & Fitness"
  | "Trips & Events"
  | "Other";

export type PaymentMethod =
  | "UPI (GPay)"
  | "UPI (PhonePe)"
  | "UPI (Paytm)"
  | "Card"
  | "Cash"
  | "Net Banking";

export type ExpenseSource = "receipt" | "screenshot" | "sms" | "manual";

export type CurrencyCode = "INR" | "USD" | "EUR";

export interface ExpenseItem {
  name: string;
  price: number;
  qty?: number;
}

export interface Expense {
  id: string;
  merchant: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  source: ExpenseSource;
  notes: string;
  items: ExpenseItem[];
  isRecurring: boolean;
  confidence?: number;
  deliveryFee?: number;
  createdAt: string;
}

export type BillingCycle = "monthly" | "quarterly" | "yearly";
export type SubscriptionStatus = "active" | "paused" | "cancel_soon";

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  cycle: BillingCycle;
  nextBillingDate: string; // YYYY-MM-DD
  category: ExpenseCategory;
  status: SubscriptionStatus;
  paymentMethod: PaymentMethod;
  studentTip: string;
  potentialMonthlySaving: number;
  lastUsedDaysAgo?: number;
  createdAt: string;
}

export interface PlannedCommitment {
  id: string;
  title: string;
  amount: number;
  category: "Trip" | "Academics" | "Event" | "Gift" | "Travel" | "Other";
  targetDate: string; // YYYY-MM-DD
  active: boolean;
  notes: string;
  createdAt: string;
}

export interface StudentPerk {
  id: string;
  title: string;
  provider: string;
  category: "Tech & Dev" | "Entertainment" | "Productivity" | "Shopping" | "Cloud" | "Campus";
  regularMonthlyValue: number;
  studentPriceText: string;
  estimatedAnnualSaving: number;
  howToClaim: string;
  requiresVitEmail: boolean;
  link: string;
  claimed: boolean;
}

export interface BudgetSettings {
  id: number;
  studentName: string;
  vitEmail: string;
  batchYear: number;
  yearOfStudyLabel: string;
  campus: string;
  currency: CurrencyCode;
  monthlyBudget: number;
  emergencyBuffer: number;
  emergencyBufferTarget: number;
  categoryLimits: Record<ExpenseCategory, number>;
  updatedAt: string;
}

export interface VitAccountSummary {
  vitEmail: string;
  studentName: string;
  batchYear: number;
  yearOfStudyLabel: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface AlternativeSuggestion {
  id: string;
  title: string;
  category: ExpenseCategory;
  currentHabit: string;
  currentMonthlyCost: number;
  suggestedAlternative: string;
  estimatedMonthlyCost: number;
  monthlySavings: number;
  difficulty: "easy" | "medium" | "switch";
  accepted: boolean;
  source: "gemini" | "smart-local";
  createdAt: string;
}

export interface SafeToSpendBreakdown {
  monthlyBudget: number;
  emergencyBuffer: number;
  emergencyBufferTarget: number;
  monthSpent: number;
  remainingSubscriptionsThisMonth: number;
  totalActiveSubscriptionsMonthly: number;
  activePlannedCommitments: number;
  plannedCommitmentsList: PlannedCommitment[];
  spendableRemaining: number;
  daysLeftInMonth: number;
  daysElapsedInMonth: number;
  dailySafeLimit: number;
  spentToday: number;
  remainingToday: number;
  projectedMonthEndSpend: number;
  projectedSavingsFromAcceptedTips: number;
  status: "safe" | "caution" | "danger";
}

export interface DashboardSummary {
  settings: BudgetSettings;
  safeToSpend: SafeToSpendBreakdown;
  totals: {
    monthSpent: number;
    lastWeekSpent: number;
    deliveryFeesMonth: number;
    transactionCount: number;
    activeSubscriptionsCount: number;
    monthlySubscriptionsTotal: number;
    yearlySubscriptionsTotal: number;
    plannedCommitmentsTotal: number;
    acceptedMonthlySavings: number;
    totalPotentialMonthlySavings: number;
    claimedPerksAnnualValue: number;
    claimedPerksCount: number;
    totalPerksCount: number;
  };
  categoryBreakdown: Array<{
    category: ExpenseCategory;
    spent: number;
    limit: number;
    percentage: number;
    color: string;
  }>;
  dailyTrend: Array<{
    date: string;
    label: string;
    spent: number;
    safeLimit: number;
  }>;
  upcomingRenewals: Subscription[];
  recentExpenses: Expense[];
  topSuggestions: AlternativeSuggestion[];
  aiMode: {
    geminiConfigured: boolean;
    model: string;
  };
}

export interface ParsedReceiptResult {
  merchant: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  items: ExpenseItem[];
  notes: string;
  isRecurring: boolean;
  suggestedBillingCycle?: BillingCycle;
  deliveryFee?: number;
  confidence: number;
  alternatives: Array<{
    title: string;
    currentCost: number;
    suggestedAlternative: string;
    estimatedCost: number;
    savingsPerOrderOrMonth: number;
  }>;
  parserMode: "gemini" | "smart-local";
  modelUsed: string;
  warning?: string;
}

export interface FoodOffer {
  id: string;
  platform:
    | "Swiggy"
    | "Zomato"
    | "EatSure"
    | "Magicpin / ONDC"
    | "Gazebo"
    | "North Square"
    | "Kunti Rolls";
  restaurant: string;
  itemName: string;
  basePrice: number;
  deliveryFee: number;
  platformFee: number;
  packagingFee: number;
  discount: number;
  effectiveTotal: number;
  rating: number;
  reviewsCount: string;
  etaMins: number;
  couponCode?: string;
  distanceLabel: string;
  valueScore: number; // higher is better (price + rating balance)
  deepLink: string;
  priceSource?: "verified-menu" | "estimated-online";
  badge?: "Best Value" | "Cheapest" | "Top Rated" | "Fastest" | "No Fees";
}

export interface TransitOption {
  id: string;
  mode: "MTC Bus" | "Suburban Train" | "Chennai Metro" | "Share Auto" | "Rapido Bike" | "Auto" | "Uber / Ola Cab";
  routeLabel: string;
  fareMin: number;
  fareMax: number;
  estimatedFare: number;
  durationMins: number;
  transfers: number;
  comfort: "Budget" | "Moderate" | "High";
  steps: string[];
  badge?: "Cheapest" | "Best Balance" | "Fastest";
  savingVsCab: number;
}

export interface TransitComparison {
  origin: string;
  destination: string;
  distanceKm: number;
  options: TransitOption[];
  tip: string;
  mode: "catalog" | "gemini";
}

export interface WrappedSummary {
  monthLabel: string;
  studentName: string;
  vitEmail: string;
  batchYear: number;
  yearOfStudyLabel: string;
  campus: string;
  personaTitle: string;
  personaEmoji: string;
  personaBlurb: string;
  totalSpent: number;
  monthlyBudget: number;
  budgetUtilizationPct: number;
  emergencyBufferProtected: number;
  totalTransactions: number;
  topMerchant: { name: string; spent: number; count: number };
  topCategory: { category: ExpenseCategory; spent: number; color: string };
  deliveryFeesPaid: number;
  deliverySavingsIfSwapped: number;
  subscriptionsMonthly: number;
  studentPlanSavingsPotential: number;
  plannedCommitmentsTotal: number;
  claimedPerksCount: number;
  claimedPerksAnnualValue: number;
  acceptedTipsMonthlySavings: number;
  streakDaysUnderLimit: number;
  avgDailySpend: number;
  dailySafeLimit: number;
  biggestExpense: { merchant: string; amount: number; date: string } | null;
  topCategories: Array<{ category: ExpenseCategory; spent: number; color: string; pct: number }>;
  funFacts: string[];
}
