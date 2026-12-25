import { CURRENCY_META } from "./constants";
import { BillingCycle, CurrencyCode } from "./types";

export function formatMoney(
  amountInInr: number,
  currency: CurrencyCode = "INR",
  options?: { compact?: boolean; showSign?: boolean }
): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const converted = amountInInr * meta.rateFromInr;
  const absValue = Math.abs(converted);

  const formatted = new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    maximumFractionDigits: options?.compact
      ? 1
      : absValue < 10 && currency !== "INR"
        ? 2
        : 0,
    notation: options?.compact && absValue >= 1000 ? "compact" : "standard",
  }).format(absValue);

  if (options?.showSign) {
    return converted >= 0 ? `+${formatted}` : `-${formatted}`;
  }
  return converted < 0 ? `-${formatted}` : formatted;
}

export function todayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysFromNowISO(days: number): string {
  return daysAgoISO(-days);
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function daysUntil(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function normalizeMonthlyCost(amount: number, cycle: BillingCycle): number {
  if (cycle === "yearly") return amount / 12;
  if (cycle === "quarterly") return amount / 3;
  return amount;
}

export function getMonthBounds(date: Date = new Date()): {
  start: string;
  end: string;
  daysInMonth: number;
  dayOfMonth: number;
  daysLeftIncludingToday: number;
} {
  const y = date.getFullYear();
  const m = date.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const dayOfMonth = date.getDate();
  const start = `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const end = `${y}-${String(m + 1).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
  return {
    start,
    end,
    daysInMonth,
    dayOfMonth,
    daysLeftIncludingToday: Math.max(1, daysInMonth - dayOfMonth + 1),
  };
}
