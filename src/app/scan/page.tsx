"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  Loader2,
  ScanLine,
  Sparkles,
  TrendingDown,
  Upload,
} from "lucide-react";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, SAMPLE_RECEIPTS } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { ExpenseCategory, ParsedReceiptResult, PaymentMethod } from "@/lib/types";

export default function ScanReceiptPage() {
  const router = useRouter();
  const [rawText, setRawText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParsedReceiptResult | null>(null);
  const [sourceType, setSourceType] = useState<"receipt" | "screenshot" | "sms">("screenshot");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    setError(null);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setSourceType("screenshot");
    } else {
      setPreviewUrl(null);
    }
  };

  const runParse = async (opts?: { text?: string; source?: "receipt" | "screenshot" | "sms" }) => {
    setParsing(true);
    setError(null);
    setSavedSuccess(false);
    try {
      let res: Response;
      if (selectedFile && !opts?.text) {
        const fd = new FormData();
        fd.append("file", selectedFile);
        if (rawText.trim()) fd.append("rawText", rawText);
        res = await fetch("/api/parse-receipt", { method: "POST", body: fd });
      } else {
        const textToParse = opts?.text ?? rawText;
        res = await fetch("/api/parse-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rawText: textToParse, fileName: opts?.source || "sms-text" }),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse");
      setResult(data);
      if (opts?.source) setSourceType(opts.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Parsing failed");
    } finally {
      setParsing(false);
    }
  };

  const handleSampleClick = (sample: (typeof SAMPLE_RECEIPTS)[number]) => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setRawText(sample.rawText);
    setSourceType(sample.source);
    runParse({ text: sample.rawText, source: sample.source });
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant: result.merchant,
          amount: Number(result.amount),
          category: result.category,
          date: result.date,
          paymentMethod: result.paymentMethod,
          source: sourceType,
          notes: result.notes,
          items: result.items,
          isRecurring: result.isRecurring,
          confidence: result.confidence,
          deliveryFee: result.deliveryFee || 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to save expense");
      setSavedSuccess(true);
      setTimeout(() => router.push("/expenses"), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          AI Vision + SMS Extractor
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Scan Receipt or UPI Screenshot
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Drop a GPay/PhonePe/Paytm screenshot, Swiggy bill, paper receipt, or paste bank debit SMS — Gemini extracts line items, fees &amp; cheaper swaps.
        </p>
      </div>

      {/* One-Click Demo Samples */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900">
            Quick Test Samples (VIT Chennai)
          </h2>
          <span className="text-[11px] text-slate-500">Click to parse instantly</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SAMPLE_RECEIPTS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleSampleClick(sample)}
              className="text-left rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 p-3.5 transition group"
            >
              <div
                className={`h-1.5 w-10 rounded-full bg-gradient-to-r ${sample.accent} mb-2.5`}
              />
              <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                {sample.label}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{sample.subtitle}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Input Panel */}
        <div className="space-y-4">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileChange(f);
            }}
            className="block rounded-2xl border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-white p-6 text-center cursor-pointer transition"
          >
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
            {previewUrl ? (
              <div className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Receipt preview"
                  className="max-h-52 mx-auto rounded-xl border border-slate-200 object-contain"
                />
                <div className="text-xs font-semibold text-slate-700">
                  {selectedFile?.name} • Click to change image
                </div>
              </div>
            ) : (
              <div className="py-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-slate-900">
                  Drop receipt photo or UPI screenshot
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  PNG, JPG, WebP up to 6 MB • Works with GPay, PhonePe, Paytm, Swiggy, Zomato
                </p>
              </div>
            )}
          </label>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Or Paste Bank SMS / Bill Text
              </label>
              <FileImage className="w-4 h-4 text-slate-400" />
            </div>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={5}
              placeholder="Example: Paid Rs 342.00 to Swiggy via Google Pay UPI for Chicken Shawarma..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
            <button
              onClick={() => runParse()}
              disabled={parsing || (!selectedFile && !rawText.trim())}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold text-sm shadow-sm transition"
            >
              {parsing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Parsing with AI...
                </>
              ) : (
                <>
                  <ScanLine className="w-4 h-4" />
                  Extract Expense Details
                </>
              )}
            </button>
            {error && (
              <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Review & Edit Panel */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col">
          {!result ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <ScanLine className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Ready to extract</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Upload a screenshot, paste an SMS, or click one of the 4 VIT Chennai sample receipts to preview the AI review flow.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Review &amp; Confirm</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-[11px] font-semibold text-slate-500">Merchant</label>
                  <input
                    value={result.merchant}
                    onChange={(e) => setResult({ ...result, merchant: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Amount (₹)</label>
                  <input
                    type="number"
                    value={result.amount}
                    onChange={(e) => setResult({ ...result, amount: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Date</label>
                  <input
                    type="date"
                    value={result.date}
                    onChange={(e) => setResult({ ...result, date: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Category</label>
                  <select
                    value={result.category}
                    onChange={(e) =>
                      setResult({ ...result, category: e.target.value as ExpenseCategory })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Payment Mode</label>
                  <select
                    value={result.paymentMethod}
                    onChange={(e) =>
                      setResult({ ...result, paymentMethod: e.target.value as PaymentMethod })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {result.items.length > 0 && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Extracted Line Items
                  </div>
                  <div className="space-y-1">
                    {result.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-slate-700">
                        <span>
                          {it.qty ? `${it.qty}× ` : ""}
                          {it.name}
                        </span>
                        <span className="font-semibold tabular-nums">₹{it.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.alternatives.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Instant Cheaper Alternatives
                  </div>
                  {result.alternatives.map((alt, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-emerald-950 gap-2">
                        <span>{alt.title}</span>
                        {alt.savingsPerOrderOrMonth > 0 && (
                          <span className="text-emerald-700 shrink-0 tabular-nums">
                            Save {formatMoney(alt.savingsPerOrderOrMonth, "INR")}
                          </span>
                        )}
                      </div>
                      <p className="text-emerald-800/85 mt-1">{alt.suggestedAlternative}</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={handleSave}
                disabled={saving || savedSuccess}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
              >
                {savedSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Saved! Redirecting to Expenses...
                  </>
                ) : saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving to SQLite...
                  </>
                ) : (
                  <>Save Expense to Budget</>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
