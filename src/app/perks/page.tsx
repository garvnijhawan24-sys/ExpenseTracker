"use client";

import React, { useEffect, useState } from "react";
import { Check, ExternalLink, Gift, GraduationCap, ShieldCheck } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { StudentPerk } from "@/lib/types";

export default function StudentPerksPage() {
  const [perks, setPerks] = useState<StudentPerk[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/perks")
      .then((r) => r.json())
      .then((d) => setPerks(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  const toggleClaimed = async (perk: StudentPerk) => {
    const next = !perk.claimed;
    await fetch(`/api/perks/${perk.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimed: next }),
    });
    setPerks((prev) => prev.map((p) => (p.id === perk.id ? { ...p, claimed: next } : p)));
  };

  const claimed = perks.filter((p) => p.claimed);
  const claimedValue = claimed.reduce((s, p) => s + p.estimatedAnnualSaving, 0);
  const totalValue = perks.reduce((s, p) => s + p.estimatedAnnualSaving, 0);
  const pct = totalValue > 0 ? Math.round((claimedValue / totalValue) * 100) : 0;

  const categories = ["all", ...Array.from(new Set(perks.map((p) => p.category)))];
  const visible = filter === "all" ? perks : perks.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full mb-2">
          <GraduationCap className="w-3.5 h-3.5" />
          @vitstudent.ac.in Perk Checklist
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Student Perks &amp; Discount Hub
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Free dev tools, cloud credits &amp; 40–50% off subscriptions you already qualify for as a VIT Chennai student.
        </p>
      </div>

      {/* Hero Progress Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-violet-900 to-slate-900 text-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
              Annual Value Unlocked
            </div>
            <div className="text-4xl font-extrabold tabular-nums mt-1">
              {formatMoney(claimedValue, "INR")}
              <span className="text-base font-medium text-indigo-200">
                {" "}
                / {formatMoney(totalValue, "INR")} per year
              </span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              {claimed.length} of {perks.length} perks claimed •{" "}
              {formatMoney(totalValue - claimedValue, "INR")}/yr still unclaimed!
            </p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
            <Gift className="w-8 h-8 text-amber-300" />
          </div>
        </div>
        <div className="mt-4 h-2.5 bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-amber-300 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border capitalize transition ${
              filter === cat
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {cat === "all" ? "All Perks" : cat}
          </button>
        ))}
      </div>

      {/* Perks Grid */}
      {loading ? (
        <div className="text-sm text-slate-400">Loading perks...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map((perk) => (
            <div
              key={perk.id}
              className={`rounded-2xl bg-white border p-5 shadow-xs flex flex-col justify-between transition ${
                perk.claimed
                  ? "border-emerald-300 bg-emerald-50/20"
                  : "border-slate-200/80"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {perk.category}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                    Save {formatMoney(perk.estimatedAnnualSaving, "INR")}/yr
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 mt-3">
                  {perk.title}
                </h3>
                <div className="text-xs font-semibold text-indigo-700 mt-0.5">
                  {perk.studentPriceText}
                </div>

                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {perk.howToClaim}
                </p>

                {perk.requiresVitEmail && (
                  <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Requires @vitstudent.ac.in or ID card
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={perk.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-700"
                >
                  Open site <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => toggleClaimed(perk)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition ${
                    perk.claimed
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-white hover:bg-indigo-700"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {perk.claimed ? "Claimed" : "Mark Claimed"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
