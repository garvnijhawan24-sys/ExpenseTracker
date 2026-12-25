"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Database,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { daysFromNowISO, formatMoney, formatShortDate } from "@/lib/format";
import { BudgetSettings, CurrencyCode, PlannedCommitment } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<BudgetSettings | null>(null);
  const [commitments, setCommitments] = useState<PlannedCommitment[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [newPlan, setNewPlan] = useState({
    title: "",
    amount: "",
    category: "Trip" as PlannedCommitment["category"],
    targetDate: daysFromNowISO(12),
    notes: "",
  });

  const loadAll = async () => {
    const [sRes, cRes] = await Promise.all([
      fetch("/api/settings"),
      fetch("/api/commitments"),
    ]);
    const sData = await sRes.json();
    const cData = await cRes.json();
    setSettings(sData.settings);
    setCommitments(Array.isArray(cData) ? cData : []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 2500);
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: settings.studentName,
          campus: settings.campus,
          currency: settings.currency,
          monthlyBudget: Number(settings.monthlyBudget),
          emergencyBuffer: Number(settings.emergencyBuffer),
          emergencyBufferTarget: Number(settings.emergencyBufferTarget),
          categoryLimits: settings.categoryLimits,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || "Could not save settings.");
      } else {
        setSettings(d.settings);
        showToast("Settings saved! Daily Safe-to-Spend updated.");
      }
    } finally {
      setSaving(false);
    }
  };

  const addCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlan.title.trim() || !newPlan.amount) return;
    const res = await fetch("/api/commitments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newPlan.title,
        amount: Number(newPlan.amount),
        category: newPlan.category,
        targetDate: newPlan.targetDate,
        notes: newPlan.notes,
        active: true,
      }),
    });
    if (res.ok) {
      setNewPlan({
        title: "",
        amount: "",
        category: "Trip",
        targetDate: daysFromNowISO(12),
        notes: "",
      });
      loadAll();
      showToast("Added commitment — deducted from monthly safe-to-spend!");
    }
  };

  const toggleCommitment = async (c: PlannedCommitment) => {
    await fetch(`/api/commitments/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !c.active }),
    });
    setCommitments((prev) =>
      prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x))
    );
  };

  const deleteCommitment = async (id: string) => {
    await fetch(`/api/commitments/${id}`, { method: "DELETE" });
    setCommitments((prev) => prev.filter((x) => x.id !== id));
  };

  const runDbAction = async (action: "seed" | "clear") => {
    const label =
      action === "seed"
        ? "Reset and reload realistic VIT Chennai demo data?"
        : "Clear all expenses, subscriptions, and planned trips?";
    if (!window.confirm(label)) return;
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    loadAll();
    showToast(action === "seed" ? "VIT Chennai demo data restored!" : "All entries cleared.");
  };

  if (!settings) {
    return <div className="py-10 text-sm text-slate-400">Loading settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Set Budget
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your monthly budget, planned trips, emergency buffer &amp; category limits.
        </p>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4" />
          {savedBanner}
        </div>
      )}

      {/* Budget & Emergency Buffer Form */}
      <form
        onSubmit={saveSettings}
        className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-5"
      >
        <h2 className="text-base font-extrabold text-slate-900">
          Pocket Money &amp; Separate Emergency Fund
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">Student Name</label>
            <input
              value={settings.studentName}
              onChange={(e) => setSettings({ ...settings, studentName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">
              VIT Student Email ID
            </label>
            <div className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-slate-700 truncate">
              {settings.vitEmail}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Campus</label>
            <input
              value={settings.campus}
              onChange={(e) => setSettings({ ...settings, campus: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Display Currency</label>
            <select
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value as CurrencyCode })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600">
              Monthly Spendable Budget (₹)
            </label>
            <input
              type="number"
              min="0"
              value={settings.monthlyBudget}
              onChange={(e) =>
                setSettings({ ...settings, monthlyBudget: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold tabular-nums"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Your monthly spendable amount
            </p>
          </div>
          <div>
            <label className="text-xs font-semibold text-sky-700 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Emergency Buffer (₹ Separate)
            </label>
            <input
              type="number"
              min="0"
              value={settings.emergencyBuffer}
              onChange={(e) =>
                setSettings({ ...settings, emergencyBuffer: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm font-bold tabular-nums"
            />
            <p className="text-[11px] text-slate-400 mt-1">Not mixed into daily safe-to-spend</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">
              Emergency Buffer Goal (₹)
            </label>
            <input
              type="number"
              min="0"
              value={settings.emergencyBufferTarget}
              onChange={(e) =>
                setSettings({ ...settings, emergencyBufferTarget: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold tabular-nums"
            />
          </div>
        </div>

        {/* Category Limits */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Category Monthly Caps (₹)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {EXPENSE_CATEGORIES.map((cat) => (
              <div key={cat}>
                <label className="text-[11px] font-medium text-slate-500">{cat}</label>
                <input
                  type="number"
                  min="0"
                  value={settings.categoryLimits[cat] ?? 1000}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      categoryLimits: {
                        ...settings.categoryLimits,
                        [cat]: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
        >
          {saving ? "Saving..." : "Save Budget Settings"}
        </button>
      </form>

      {/* Planned Commitments (Trips, Events, Lab Fees) */}
      <div
        id="commitments"
        className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-sky-600" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Planned Commitments (Subtracted from Monthly Budget)
            </h2>
            <p className="text-xs text-slate-500">
              Add necessary expenses like a 2-day trip, club tee, or exam printouts so your Daily Safe-to-Spend stays accurate.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {commitments.map((c) => (
            <div
              key={c.id}
              className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border ${
                c.active
                  ? "bg-sky-50/40 border-sky-200"
                  : "bg-slate-50 border-slate-200 opacity-65"
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={c.active}
                  onChange={() => toggleCommitment(c)}
                  className="rounded text-sky-600"
                />
                <div>
                  <div className="text-sm font-bold text-slate-900">{c.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {c.category} • Target {formatShortDate(c.targetDate)}
                    {c.notes ? ` • ${c.notes}` : ""}
                  </div>
                </div>
              </label>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                  {formatMoney(c.amount, "INR")}
                </span>
                <button
                  onClick={() => deleteCommitment(c.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={addCommitment}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3 border-t border-slate-100"
        >
          <input
            required
            value={newPlan.title}
            onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })}
            placeholder="e.g., 2-Day Mahabalipuram Trip"
            className="sm:col-span-5 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="1"
            value={newPlan.amount}
            onChange={(e) => setNewPlan({ ...newPlan, amount: e.target.value })}
            placeholder="₹ Amount"
            className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
          />
          <select
            value={newPlan.category}
            onChange={(e) =>
              setNewPlan({ ...newPlan, category: e.target.value as PlannedCommitment["category"] })
            }
            className="sm:col-span-3 rounded-xl border border-slate-200 px-2.5 py-2 text-sm bg-white"
          >
            <option value="Trip">Trip</option>
            <option value="Event">Club / Event</option>
            <option value="Academics">Academics / Lab</option>
            <option value="Travel">Home Travel</option>
            <option value="Gift">Gift</option>
            <option value="Other">Other</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold py-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>
      </div>

      {/* Demo data */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Demo data</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => runDbAction("seed")}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Demo Data
          </button>
          <button
            onClick={() => runDbAction("clear")}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
