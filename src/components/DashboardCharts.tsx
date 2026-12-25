"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/format";
import { CurrencyCode, DashboardSummary } from "@/lib/types";

export function DashboardCharts({
  categoryBreakdown,
  dailyTrend,
  dailySafeLimit,
  currency,
}: {
  categoryBreakdown: DashboardSummary["categoryBreakdown"];
  dailyTrend: DashboardSummary["dailyTrend"];
  dailySafeLimit: number;
  currency: CurrencyCode;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* 14-day Daily Spending vs Safe Limit */}
      <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              14-Day Spend vs Daily Safe Limit
            </h3>
            <p className="text-xs text-slate-500">
              Dashed line marks your current cap ({formatMoney(dailySafeLimit, currency)}/day)
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [formatMoney(value, currency), "Spent"]}
              />
              <ReferenceLine
                y={dailySafeLimit}
                stroke="#059669"
                strokeDasharray="4 4"
                strokeWidth={2}
              />
              <Bar dataKey="spent" radius={[6, 6, 0, 0]} maxBarSize={32}>
                {dailyTrend.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={
                      entry.spent > dailySafeLimit && dailySafeLimit > 0
                        ? "#f43f5e"
                        : "#10b981"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown Donut */}
      <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">Spending by Category</h3>
          <p className="text-xs text-slate-500">This month&apos;s variable outflow</p>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
            No expenses logged this month yet.
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between gap-3">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="spent"
                    nameKey="category"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatMoney(value, currency), "Spent"]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {categoryBreakdown.slice(0, 6).map((cat) => (
                <div key={cat.category} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-slate-700 font-medium truncate">{cat.category}</span>
                  </div>
                  <span className="font-semibold text-slate-900 tabular-nums shrink-0 ml-2">
                    {formatMoney(cat.spent, currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
