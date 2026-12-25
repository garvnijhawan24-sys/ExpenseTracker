"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import { CurrencyCode, SafeToSpendBreakdown } from "@/lib/types";

export function SafeToSpendCard({
  data,
  currency,
}: {
  data: SafeToSpendBreakdown;
  currency: CurrencyCode;
}) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const statusConfig = {
    safe: {
      badge: "On Track",
      badgeClass: "bg-emerald-500/20 text-emerald-100 border-emerald-400/30",
      gradient: "from-emerald-950 via-emerald-900 to-teal-900",
      barColor: "bg-emerald-400",
    },
    caution: {
      badge: "Watch Pace",
      badgeClass: "bg-amber-500/20 text-amber-100 border-amber-400/30",
      gradient: "from-slate-900 via-amber-950 to-slate-900",
      barColor: "bg-amber-400",
    },
    danger: {
      badge: "Budget Tight",
      badgeClass: "bg-rose-500/25 text-rose-100 border-rose-400/30",
      gradient: "from-slate-950 via-rose-950 to-slate-900",
      barColor: "bg-rose-400",
    },
  }[data.status];

  const todayPct =
    data.dailySafeLimit > 0
      ? Math.min(100, Math.round((data.spentToday / data.dailySafeLimit) * 100))
      : 100;

  const bufferPct =
    data.emergencyBufferTarget > 0
      ? Math.min(100, Math.round((data.emergencyBuffer / data.emergencyBufferTarget) * 100))
      : 100;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Main Safe-to-Spend Hero */}
      <div
        className={`xl:col-span-2 rounded-2xl bg-gradient-to-br ${statusConfig.gradient} text-white p-6 shadow-sm relative overflow-hidden`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Daily Safe-to-Spend Limit
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusConfig.badgeClass}`}
              >
                {statusConfig.badge}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                {formatMoney(data.dailySafeLimit, currency)}
              </span>
              <span className="text-sm text-white/70 font-medium">/ day</span>
            </div>
            <p className="text-sm text-white/80 mt-2">
              {data.remainingToday >= 0 ? (
                <>
                  You can spend{" "}
                  <span className="font-bold text-white tabular-nums">
                    {formatMoney(data.remainingToday, currency)}
                  </span>{" "}
                  more today • {data.daysLeftInMonth} days left in month
                </>
              ) : (
                <>
                  Over today&apos;s limit by{" "}
                  <span className="font-bold text-rose-200 tabular-nums">
                    {formatMoney(Math.abs(data.remainingToday), currency)}
                  </span>{" "}
                  • {data.daysLeftInMonth} days left to rebalance
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <Link
              href="/settings#commitments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Trip / Commitment
            </Link>
            <button
              onClick={() => setShowBreakdown((s) => !s)}
              className="inline-flex items-center gap-1 text-xs font-medium text-white/75 hover:text-white transition"
            >
              Formula breakdown
              {showBreakdown ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Today's progress bar */}
        <div className="mt-5 relative z-10">
          <div className="flex items-center justify-between text-xs text-white/75 mb-1.5">
            <span>Spent today: {formatMoney(data.spentToday, currency)}</span>
            <span className="tabular-nums">{todayPct}% of daily cap</span>
          </div>
          <div className="h-2.5 w-full bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${statusConfig.barColor}`}
              style={{ width: `${todayPct}%` }}
            />
          </div>
        </div>

        {/* Formula Breakdown Drawer */}
        {showBreakdown && (
          <div className="mt-5 pt-4 border-t border-white/15 text-xs grid grid-cols-1 sm:grid-cols-3 gap-3 relative z-10">
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-white/65">Monthly Budget</div>
              <div className="text-sm font-bold tabular-nums mt-0.5">
                {formatMoney(data.monthlyBudget, currency)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-white/65">− Planned Trips/Events</div>
              <div className="text-sm font-bold tabular-nums text-sky-200 mt-0.5">
                {formatMoney(data.activePlannedCommitments, currency)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-white/65">− Spent So Far</div>
              <div className="text-sm font-bold tabular-nums text-rose-200 mt-0.5">
                {formatMoney(data.monthSpent, currency)}
              </div>
            </div>
            <div className="sm:col-span-3 rounded-xl bg-black/20 p-3 flex flex-wrap items-center justify-between gap-2 text-white/85">
              <span>
                ({formatMoney(data.monthlyBudget, currency)} −{" "}
                {formatMoney(data.activePlannedCommitments, currency)} −{" "}
                {formatMoney(data.monthSpent, currency)}) ÷ {data.daysLeftInMonth} days
              </span>
              <span className="font-bold text-emerald-300 tabular-nums">
                = {formatMoney(data.dailySafeLimit, currency)} / day
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Separate Emergency Buffer Jar */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Emergency Buffer</h3>
                <p className="text-[11px] text-slate-500">Kept separate from daily spend</p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              Protected
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {formatMoney(data.emergencyBuffer, currency)}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              / {formatMoney(data.emergencyBufferTarget, currency)} goal
            </span>
          </div>

          <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${bufferPct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {data.projectedSavingsFromAcceptedTips > 0 ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <TrendingDown className="w-3.5 h-3.5" />
              +{formatMoney(data.projectedSavingsFromAcceptedTips, currency)}/mo tips active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-slate-500">
              <TrendingUp className="w-3.5 h-3.5" />
              Medical, home travel &amp; urgent cash
            </span>
          )}
          <Link
            href="/settings"
            className="text-sky-700 hover:text-sky-800 font-semibold"
          >
            Edit
          </Link>
        </div>
      </div>
    </div>
  );
}
