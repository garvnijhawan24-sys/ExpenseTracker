import { CurrencyCode, ExpenseCategory, PaymentMethod } from "./types";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food & Delivery",
  "Campus Snacks",
  "Groceries",
  "Transport",
  "Subscriptions",
  "Study & Books",
  "Shopping",
  "Entertainment",
  "Health & Fitness",
  "Trips & Events",
  "Other",
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  "UPI (GPay)",
  "UPI (PhonePe)",
  "UPI (Paytm)",
  "Card",
  "Cash",
  "Net Banking",
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  "Food & Delivery": "#F97316",
  "Campus Snacks": "#FB923C",
  Groceries: "#10B981",
  Transport: "#3B82F6",
  Subscriptions: "#6366F1",
  "Study & Books": "#8B5CF6",
  Shopping: "#EC4899",
  Entertainment: "#F59E0B",
  "Health & Fitness": "#14B8A6",
  "Trips & Events": "#0EA5E9",
  Other: "#64748B",
};

export const CATEGORY_BG_CLASSES: Record<ExpenseCategory, string> = {
  "Food & Delivery": "bg-orange-50 text-orange-700 border-orange-200",
  "Campus Snacks": "bg-amber-50 text-amber-800 border-amber-200",
  Groceries: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Transport: "bg-blue-50 text-blue-700 border-blue-200",
  Subscriptions: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Study & Books": "bg-violet-50 text-violet-700 border-violet-200",
  Shopping: "bg-pink-50 text-pink-700 border-pink-200",
  Entertainment: "bg-yellow-50 text-yellow-800 border-yellow-200",
  "Health & Fitness": "bg-teal-50 text-teal-700 border-teal-200",
  "Trips & Events": "bg-sky-50 text-sky-700 border-sky-200",
  Other: "bg-slate-100 text-slate-700 border-slate-200",
};

export const DEFAULT_CATEGORY_LIMITS: Record<ExpenseCategory, number> = {
  "Food & Delivery": 2500,
  "Campus Snacks": 1000,
  Groceries: 900,
  Transport: 1200,
  Subscriptions: 700,
  "Study & Books": 800,
  Shopping: 1200,
  Entertainment: 800,
  "Health & Fitness": 500,
  "Trips & Events": 1500,
  Other: 600,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; rateFromInr: number; label: string }
> = {
  INR: { symbol: "₹", locale: "en-IN", rateFromInr: 1, label: "INR (₹)" },
  USD: { symbol: "$", locale: "en-US", rateFromInr: 0.012, label: "USD ($)" },
  EUR: { symbol: "€", locale: "de-DE", rateFromInr: 0.011, label: "EUR (€)" },
};

export interface SampleReceipt {
  id: string;
  label: string;
  subtitle: string;
  tag: string;
  rawText: string;
  merchant: string;
  amount: number;
  source: "receipt" | "screenshot" | "sms";
  paymentMethod: PaymentMethod;
  accent: string;
}

export const SAMPLE_RECEIPTS: SampleReceipt[] = [
  {
    id: "swiggy-shawarma",
    label: "Swiggy Late-Night Shawarma",
    subtitle: "Screenshot • ₹342 via GPay",
    tag: "Food & Delivery",
    merchant: "Swiggy",
    amount: 342,
    source: "screenshot",
    paymentMethod: "UPI (GPay)",
    accent: "from-orange-500 to-amber-500",
    rawText: `SWIGGY ORDER DELIVERED
Restaurant: Al-Arabian Shawarma - Kelambakkam
1 x Chicken Loaded Shawarma Roll   ₹199
1 x Mint Lime Cooler                ₹65
Delivery Fee                        ₹38
Platform Fee                        ₹10
Packaging & GST                     ₹30
TOTAL PAID: ₹342.00
Paid via Google Pay (UPI)
Delivered near VIT Chennai Gate 1`,
  },
  {
    id: "gazebo-coffee",
    label: "Gazebo Cold Coffee UPI",
    subtitle: "GPay Screenshot • ₹160",
    tag: "Campus Snacks",
    merchant: "Gazebo Food Court",
    amount: 160,
    source: "screenshot",
    paymentMethod: "UPI (GPay)",
    accent: "from-amber-700 to-orange-600",
    rawText: `Google Pay
Paid to Gazebo Cafe - VIT Chennai
₹160.00
Completed
UPI transaction ID: 638291045123
1 x Chocolate Cold Coffee ₹90
1 x Peri Peri Fries ₹70`,
  },
  {
    id: "mtc-tambaram",
    label: "Uber Auto to Tambaram",
    subtitle: "Receipt • ₹295",
    tag: "Transport",
    merchant: "Uber Auto",
    amount: 295,
    source: "screenshot",
    paymentMethod: "UPI (Paytm)",
    accent: "from-blue-600 to-cyan-500",
    rawText: `Uber Trip Receipt
Pickup: VIT Chennai Main Gate, Kelambakkam-Vandalur Rd
Drop: Tambaram Railway Station
Distance: 17.4 km • 38 min
Base + Surge Fare ₹295.00
Paid via Paytm UPI`,
  },
  {
    id: "spotify-renewal",
    label: "Spotify AutoPay SMS",
    subtitle: "Bank SMS • ₹119/month",
    tag: "Subscription",
    merchant: "Spotify India",
    amount: 119,
    source: "sms",
    paymentMethod: "UPI (PhonePe)",
    accent: "from-indigo-600 to-violet-600",
    rawText: `Alert: Rs 119.00 debited from A/C XX4821 towards Spotify India AutoPay mandate on PhonePe UPI. Monthly recurring subscription plan: Individual Premium.`,
  },
];

export const PLATFORM_COLORS: Record<string, string> = {
  Swiggy: "bg-orange-50 text-orange-700 border-orange-200",
  Zomato: "bg-rose-50 text-rose-700 border-rose-200",
  EatSure: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Magicpin / ONDC": "bg-violet-50 text-violet-700 border-violet-200",
  Gazebo: "bg-teal-50 text-teal-800 border-teal-300",
  "North Square": "bg-sky-50 text-sky-800 border-sky-300",
  "Kunti Rolls": "bg-amber-50 text-amber-900 border-amber-300",
};
