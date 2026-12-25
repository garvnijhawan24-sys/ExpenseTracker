"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Gift,
  ScanLine,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { CATEGORY_BG_CLASSES } from "@/lib/constants";
import { formatMoney, formatShortDate } from "@/lib/format";
import { DashboardSummary } from "@/lib/types";
import { SafeToSpendCard } from "@/components/SafeToSpendCard";
import { DashboardCharts } from "@/components/DashboardCharts";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 rounded-xl" />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 h-52 bg-slate-200 rounded-2xl" />
          <div className="h-52 bg-slate-200 rounded-2xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
        <p className="text-slate-600">Could not load dashboard data. Please refresh.</p>
      </div>
    );
  }

  const currency = data.settings.currency;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Hey {data.settings.studentName}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Your daily budget overview
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/alternatives"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold shadow-2xs transition"
          >
            <UtensilsCrossed className="w-4 h-4 text-orange-500" />
            Compare Food
          </Link>
          <Link
            href="/scan"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <ScanLine className="w-4 h-4" />
            Scan Receipt
          </Link>
        </div>
      </div>

      {/* Safe-to-Spend Hero + Separate Emergency Buffer */}
      <SafeToSpendCard data={data.safeToSpend} currency={currency} />

      {/* 3 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Spent This Month</span>
            <Wallet className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 tabular-nums">
            {formatMoney(data.totals.monthSpent, currency)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {data.totals.transactionCount} txns • {formatMoney(data.totals.deliveryFeesMonth, currency)} in delivery fees
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Planned Trips &amp; Events</span>
            <CalendarClock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 tabular-nums">
            {formatMoney(data.totals.plannedCommitmentsTotal, currency)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {data.safeToSpend.plannedCommitmentsList.length} reserved from monthly budget
          </div>
        </div>

        <Link
          href="/perks"
          className="rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-200/70 p-4 shadow-xs hover:border-indigo-300 transition"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-700">
            <span>Student Perks Claimed</span>
            <Gift className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-950 mt-2 tabular-nums">
            {data.totals.claimedPerksCount}/{data.totals.totalPerksCount}
          </div>
          <div className="text-[11px] text-indigo-700/80 mt-1">
            {formatMoney(data.totals.claimedPerksAnnualValue, currency)}/yr unlocked →
          </div>
        </Link>
      </div>

      {/* Charts */}
      <DashboardCharts
        categoryBreakdown={data.categoryBreakdown}
        dailyTrend={data.dailyTrend}
        dailySafeLimit={data.safeToSpend.dailySafeLimit}
        currency={currency}
      />

      {/* Bottom 3-Card Grid: Recent Transactions, Upcoming Renewals, Monthly Wrapped CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Recent Transactions</h3>
            <Link
              href="/expenses"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.recentExpenses.map((e) => (
              <div key={e.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {e.merchant}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                      {e.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${CATEGORY_BG_CLASSES[e.category]}`}
                    >
                      {e.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatShortDate(e.date)} • {e.paymentMethod}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    -{formatMoney(e.amount, currency)}
                  </div>
                  {(e.deliveryFee || 0) > 0 && (
                    <div className="text-[10px] text-orange-600 font-medium">
                      incl. {formatMoney(e.deliveryFee || 0, currency)} fees
                    </div>
                  )}
                </div>
              </div>
            ))}
            {data.recentExpenses.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">
                No expenses yet. Scan a receipt or add one manually!
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Wrapped Promo Card */}
        <div className="space-y-4">
          <Link
            href="/wrapped"
            className="block rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-600 text-white p-6 shadow-sm hover:opacity-95 transition h-full"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80">
              <Sparkles className="w-4 h-4" />
              Monthly Wrapped
            </div>
            <h3 className="text-xl font-extrabold mt-3">
              Your spending story is ready
            </h3>
            <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
              Top spots, delivery-fee plot twists, streaks &amp; your monthly persona.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-4 py-2 rounded-full">
              Play Wrapped <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
