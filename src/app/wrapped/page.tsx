"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Gift,
  Pause,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import { WrappedSummary } from "@/lib/types";

const SLIDE_DURATION_MS = 6500;
const TOTAL_SLIDES = 8;

function useCountUp(target: number, active: boolean, durationMs = 1100): number {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active) {
      setVal(0);
      return;
    }
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, active, durationMs]);

  return val;
}

const SLIDE_THEMES = [
  // 0: Intro
  "from-[#090d16] via-[#2e1065] to-[#064e3b]",
  // 1: Total Spent
  "from-[#022c22] via-[#065f46] to-[#0f766e]",
  // 2: Top Merchant
  "from-[#3b0764] via-[#701a75] to-[#be185d]",
  // 3: Delivery Fees Twist
  "from-[#431407] via-[#9a3412] to-[#be123c]",
  // 4: Categories
  "from-[#0f172a] via-[#1e1b4b] to-[#312e81]",
  // 5: Emergency Buffer & Subs
  "from-[#082f49] via-[#075985] to-[#065f46]",
  // 6: Persona Reveal
  "from-[#4c1d95] via-[#6d28d9] to-[#db2777]",
  // 7: Final Recap Card
  "from-[#020617] via-[#1e1b4b] to-[#064e3b]",
];

const BAR_NEON_COLORS = ["#34d399", "#fb923c", "#f472b6", "#38bdf8", "#facc15"];

export default function WrappedPage() {
  const [data, setData] = useState<WrappedSummary | null>(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/wrapped")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  const nextSlide = useCallback(() => {
    setSlide((s) => (s < TOTAL_SLIDES - 1 ? s + 1 : s));
    setProgress(0);
  }, []);

  const prevSlide = useCallback(() => {
    setSlide((s) => (s > 0 ? s - 1 : 0));
    setProgress(0);
  }, []);

  const replay = () => {
    setSlide(0);
    setProgress(0);
    setPaused(false);
  };

  // Auto-advance timer (like Instagram / Spotify Stories)
  useEffect(() => {
    if (!data || paused || slide >= TOTAL_SLIDES - 1) return;
    const stepMs = 50;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / SLIDE_DURATION_MS) * 100;
        if (next >= 100) {
          setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => clearInterval(interval);
  }, [data, paused, slide]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Space)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextSlide();
      else if (e.key === "ArrowLeft") prevSlide();
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextSlide, prevSlide]);

  const spentAnimated = useCountUp(data?.totalSpent || 0, slide === 1, 1000);
  const merchantAnimated = useCountUp(data?.topMerchant.spent || 0, slide === 2, 1000);
  const deliveryAnimated = useCountUp(data?.deliveryFeesPaid || 0, slide === 3, 1000);
  const bufferAnimated = useCountUp(data?.emergencyBufferProtected || 0, slide === 5, 1000);
  const perksAnimated = useCountUp(data?.claimedPerksAnnualValue || 0, slide === 5, 1100);

  if (!data) {
    return (
      <div className="min-h-[70vh] rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-emerald-950 text-white flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center animate-pulse">
          <Sparkles className="w-6 h-6 text-emerald-300" />
        </div>
        <p className="text-sm font-semibold text-white/80">Cueing up your VIT Chennai Wrapped...</p>
      </div>
    );
  }

  const gazeboShawarmas = Math.max(1, Math.floor(data.deliveryFeesPaid / 90));
  const kuntiEggRolls = Math.max(1, Math.floor(data.deliveryFeesPaid / 50));

  const shareText = `🎧 My NexusSpend Wrapped (${data.monthLabel} • ${data.campus})
Student: ${data.studentName}
Persona: ${data.personaEmoji} ${data.personaTitle}
Total Spent: ${formatMoney(data.totalSpent, "INR")} / ${formatMoney(data.monthlyBudget, "INR")}
Top Merchant: ${data.topMerchant.name} (${formatMoney(data.topMerchant.spent, "INR")})
Delivery Fees Paid: ${formatMoney(data.deliveryFeesPaid, "INR")}
Emergency Jar Protected: ${formatMoney(data.emergencyBufferProtected, "INR")}
Student Perks Unlocked: ${data.claimedPerksCount} (${formatMoney(data.claimedPerksAnnualValue, "INR")}/yr)`;

  const copySummary = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* Subtle Top Actions Bar */}
      <div className="flex items-center justify-between text-xs no-print">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium hidden sm:inline">
            Slide {slide + 1} / {TOTAL_SLIDES} • Tap edges or press ← →
          </span>
          <button
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
            title={paused ? "Resume story" : "Pause story"}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? "Play" : "Pause"}
          </button>
          <button
            onClick={replay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
        </div>
      </div>

      {/* STORY VIEWPORT */}
      <div
        className={`relative rounded-[2rem] bg-gradient-to-br ${SLIDE_THEMES[slide]} text-white shadow-2xl overflow-hidden min-h-[600px] sm:min-h-[640px] flex flex-col justify-between transition-colors duration-700 select-none`}
      >
        {/* Floating Animated Ambient Shapes */}
        <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-400/20 blur-3xl anim-float" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl anim-float-delay" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-white/10 anim-spin-slow" />

        {/* Segmented Progress Bar (Stories UI) */}
        <div className="relative z-20 px-4 pt-4 flex items-center gap-1.5 no-print">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const width =
              idx < slide ? 100 : idx === slide ? (slide === TOTAL_SLIDES - 1 ? 100 : progress) : 0;
            return (
              <button
                key={idx}
                onClick={() => {
                  setSlide(idx);
                  setProgress(0);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full bg-white rounded-full transition-[width] duration-75"
                  style={{ width: `${width}%` }}
                />
              </button>
            );
          })}
        </div>

        {/* Brand Mini Header inside Story */}
        <div className="relative z-20 px-6 pt-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            NexusSpend Wrapped
          </span>
          <span>{data.monthLabel}</span>
        </div>

        {/* Left / Right Invisible Tap Zones (except on final recap slide buttons) */}
        <button
          onClick={prevSlide}
          disabled={slide === 0}
          aria-label="Previous slide"
          className="absolute left-0 top-20 bottom-20 w-1/4 z-10 cursor-pointer bg-transparent border-0 focus:outline-none disabled:cursor-default"
        />
        <button
          onClick={nextSlide}
          disabled={slide === TOTAL_SLIDES - 1}
          aria-label="Next slide"
          className="absolute right-0 top-20 bottom-20 w-1/4 z-10 cursor-pointer bg-transparent border-0 focus:outline-none disabled:cursor-default"
        />

        {/* ========================= */}
        {/* ACTIVE SLIDE CONTENT      */}
        {/* ========================= */}
        <div
          key={slide}
          className="relative z-20 flex-1 flex flex-col justify-center px-7 sm:px-9 py-6 pointer-events-none"
        >
          {/* SLIDE 0: INTRO */}
          {slide === 0 && (
            <div className="text-center space-y-5">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 anim-pop"
                style={{ animationDelay: "0.05s" }}
              >
                {data.campus}
              </div>
              <h1
                className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08] anim-pop"
                style={{ animationDelay: "0.18s" }}
              >
                Hey {data.studentName},
                <br />
                <span className="bg-gradient-to-r from-emerald-300 via-yellow-200 to-pink-300 bg-clip-text text-transparent">
                  your money had a wild month.
                </span>
              </h1>
              <p
                className="text-sm sm:text-base text-white/80 max-w-sm mx-auto anim-pop"
                style={{ animationDelay: "0.35s" }}
              >
                From late-night shawarma runs to safe-to-spend streaks — here is your {data.monthLabel} Wrapped.
              </p>
              <div className="pt-3 anim-pop pointer-events-auto" style={{ animationDelay: "0.52s" }}>
                <button
                  onClick={nextSlide}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-slate-950 font-black text-sm hover:scale-105 active:scale-95 transition anim-glow"
                >
                  Let&apos;s Unwrap It
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* SLIDE 1: TOTAL SPENT COUNT-UP */}
          {slide === 1 && (
            <div className="space-y-6">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300 anim-pop">
                Chapter 01 • The Damage
              </div>
              <div className="anim-pop" style={{ animationDelay: "0.14s" }}>
                <p className="text-lg font-bold text-white/80">This month, you spent</p>
                <div className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums mt-2 text-emerald-200">
                  {formatMoney(spentAnimated, "INR")}
                </div>
                <p className="text-sm text-white/75 mt-2">
                  out of your <strong>{formatMoney(data.monthlyBudget, "INR")}</strong> pocket money ({data.totalTransactions} transactions)
                </p>
              </div>

              <div className="anim-pop space-y-2" style={{ animationDelay: "0.35s" }}>
                <div className="flex justify-between text-xs font-bold text-white/80">
                  <span>Budget Used</span>
                  <span className="tabular-nums">{data.budgetUtilizationPct}%</span>
                </div>
                <div className="h-4 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-yellow-300 transition-all duration-1000"
                    style={{ width: `${Math.min(100, data.budgetUtilizationPct)}%` }}
                  />
                </div>
              </div>

              <div
                className="grid grid-cols-2 gap-3 anim-pop"
                style={{ animationDelay: "0.52s" }}
              >
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="text-[11px] text-white/65 font-semibold">Avg Daily Spend</div>
                  <div className="text-2xl font-black tabular-nums mt-0.5">
                    {formatMoney(data.avgDailySpend, "INR")}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="text-[11px] text-white/65 font-semibold">Daily Safe Limit</div>
                  <div className="text-2xl font-black tabular-nums text-emerald-300 mt-0.5">
                    {formatMoney(data.dailySafeLimit, "INR")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: TOP MERCHANT SPOTLIGHT */}
          {slide === 2 && (
            <div className="text-center space-y-5">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-pink-200 anim-pop">
                Chapter 02 • Your #1 Obsession
              </div>
              <div className="text-6xl anim-pop" style={{ animationDelay: "0.12s" }}>
                🏆
              </div>
              <p className="text-base text-white/80 font-semibold anim-pop" style={{ animationDelay: "0.22s" }}>
                You kept going back to...
              </p>
              <h2
                className="text-3xl sm:text-5xl font-black tracking-tight text-yellow-200 leading-tight anim-pop"
                style={{ animationDelay: "0.34s" }}
              >
                {data.topMerchant.name}
              </h2>
              <div
                className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/15 border border-white/25 anim-pop"
                style={{ animationDelay: "0.5s" }}
              >
                <span className="text-2xl font-black tabular-nums">
                  {formatMoney(merchantAnimated, "INR")}
                </span>
                <span className="w-px h-6 bg-white/30" />
                <span className="text-xs font-bold uppercase tracking-wider text-pink-100">
                  {data.topMerchant.count} {data.topMerchant.count === 1 ? "order" : "orders"}
                </span>
              </div>
              {data.biggestExpense && (
                <p
                  className="text-xs text-white/75 anim-pop"
                  style={{ animationDelay: "0.66s" }}
                >
                  Biggest single drop: <strong>{data.biggestExpense.merchant}</strong> ({formatMoney(data.biggestExpense.amount, "INR")})
                </p>
              )}
            </div>
          )}

          {/* SLIDE 3: DELIVERY FEES PLOT TWIST */}
          {slide === 3 && (
            <div className="space-y-6">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-orange-300 anim-pop">
                Chapter 03 • Plot Twist
              </div>
              <div className="anim-pop" style={{ animationDelay: "0.14s" }}>
                <p className="text-lg font-bold text-white/85">
                  You paid in delivery, platform &amp; packing fees alone:
                </p>
                <div className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums text-orange-200 mt-2">
                  {formatMoney(deliveryAnimated, "INR")}
                </div>
              </div>

              {data.deliveryFeesPaid > 0 ? (
                <div className="space-y-3">
                  <div
                    className="rounded-2xl bg-black/25 border border-white/15 p-4 flex items-center gap-3.5 anim-slide"
                    style={{ animationDelay: "0.38s" }}
                  >
                    <span className="text-3xl">🌯</span>
                    <div className="text-sm">
                      That&apos;s <strong className="text-yellow-300">{gazeboShawarmas} Regular Chicken Shawarma Rolls</strong> at <strong>Gazebo</strong> (₹90 each)!
                    </div>
                  </div>
                  <div
                    className="rounded-2xl bg-black/25 border border-white/15 p-4 flex items-center gap-3.5 anim-slide"
                    style={{ animationDelay: "0.56s" }}
                  >
                    <span className="text-3xl">🥚</span>
                    <div className="text-sm">
                      Or <strong className="text-amber-300">{kuntiEggRolls} Egg Rolls</strong> at <strong>Kunti Kolkata Rolls</strong> (₹50 each)!
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="rounded-2xl bg-emerald-500/20 border border-emerald-300/30 p-5 text-sm font-semibold text-emerald-100 anim-pop"
                  style={{ animationDelay: "0.38s" }}
                >
                  ZERO delivery fees logged this month! You walked to Gazebo &amp; North Square like a legend. 🏆
                </div>
              )}
            </div>
          )}

          {/* SLIDE 4: TOP CATEGORIES STAGGERED BARS */}
          {slide === 4 && (
            <div className="space-y-6">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-sky-300 anim-pop">
                Chapter 04 • Where It Went
              </div>
              <h2
                className="text-3xl font-black tracking-tight anim-pop"
                style={{ animationDelay: "0.1s" }}
              >
                Your top spending eras
              </h2>

              <div className="space-y-4">
                {data.topCategories.map((c, idx) => (
                  <div
                    key={c.category}
                    className="anim-slide"
                    style={{ animationDelay: `${0.22 + idx * 0.14}s` }}
                  >
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="font-extrabold text-base flex items-center gap-2">
                        <span className="text-xs font-black text-white/50">#{idx + 1}</span>
                        {c.category}
                      </span>
                      <span className="font-black tabular-nums text-sm">
                        {formatMoney(c.spent, "INR")}{" "}
                        <span className="text-white/60 font-semibold">({c.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-4 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${Math.max(8, c.pct)}%`,
                          backgroundColor: BAR_NEON_COLORS[idx % BAR_NEON_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 5: EMERGENCY JAR & STUDENT PERKS */}
          {slide === 5 && (
            <div className="space-y-5">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-sky-200 anim-pop">
                Chapter 05 • Smart Moves
              </div>

              <div
                className="rounded-2xl bg-white/12 border border-white/20 p-5 anim-pop"
                style={{ animationDelay: "0.16s" }}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-200">
                  <ShieldCheck className="w-4 h-4" />
                  Emergency Buffer (Untouched!)
                </div>
                <div className="text-4xl font-black tabular-nums text-sky-100 mt-1.5">
                  {formatMoney(bufferAnimated, "INR")}
                </div>
                <p className="text-xs text-white/75 mt-1">
                  Kept 100% separate from daily pocket money — zero stress!
                </p>
              </div>

              <div
                className="rounded-2xl bg-emerald-500/20 border border-emerald-300/30 p-5 anim-pop"
                style={{ animationDelay: "0.34s" }}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  <Gift className="w-4 h-4" />
                  Student Perks Unlocked
                </div>
                <div className="text-4xl font-black tabular-nums text-emerald-100 mt-1.5">
                  {formatMoney(perksAnimated, "INR")}
                  <span className="text-base font-bold text-emerald-200"> /yr</span>
                </div>
                <p className="text-xs text-emerald-50/85 mt-1">
                  {data.claimedPerksCount} VIT Chennai perks claimed •{" "}
                  {data.studentPlanSavingsPotential > 0
                    ? `₹${data.studentPlanSavingsPotential}/mo more possible via SheerID!`
                    : "Maxed out student discounts!"}
                </p>
              </div>

              <div
                className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 flex items-center justify-between text-xs anim-pop"
                style={{ animationDelay: "0.52s" }}
              >
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Flame className="w-4 h-4 text-amber-300" />
                  Under-Limit Streak
                </span>
                <span className="text-base font-black text-amber-200 tabular-nums">
                  {data.streakDaysUnderLimit} days straight
                </span>
              </div>
            </div>
          )}

          {/* SLIDE 6: PERSONA REVEAL (CONFETTI!) */}
          {slide === 6 && (
            <div className="relative text-center space-y-5">
              {/* Confetti Particles */}
              <div className="pointer-events-none absolute inset-x-0 -top-12 h-64 overflow-hidden">
                {["bg-yellow-300", "bg-emerald-300", "bg-pink-300", "bg-sky-300", "bg-white"].map(
                  (col, i) => (
                    <React.Fragment key={i}>
                      <span
                        className={`absolute w-2.5 h-2.5 rounded-sm ${col} anim-confetti`}
                        style={{ left: `${10 + i * 19}%`, animationDelay: `${i * 0.25}s` }}
                      />
                      <span
                        className={`absolute w-2 h-2 rounded-full ${col} anim-confetti`}
                        style={{ left: `${18 + i * 16}%`, animationDelay: `${0.6 + i * 0.3}s` }}
                      />
                    </React.Fragment>
                  )
                )}
              </div>

              <div className="text-xs font-black uppercase tracking-[0.22em] text-yellow-200 anim-pop">
                And finally... your persona is
              </div>
              <div
                className="text-7xl sm:text-8xl anim-pop"
                style={{ animationDelay: "0.22s" }}
              >
                {data.personaEmoji}
              </div>
              <h2
                className="text-3xl sm:text-4xl font-black tracking-tight leading-tight anim-pop"
                style={{ animationDelay: "0.4s" }}
              >
                {data.personaTitle}
              </h2>
              <p
                className="text-sm sm:text-base text-white/85 max-w-sm mx-auto leading-relaxed anim-pop"
                style={{ animationDelay: "0.58s" }}
              >
                {data.personaBlurb}
              </p>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-white/15 border border-white/25 anim-pop"
                style={{ animationDelay: "0.75s" }}
              >
                <Trophy className="w-4 h-4 text-yellow-300" />
                Top 15% of disciplined campus spenders
              </div>
            </div>
          )}

          {/* SLIDE 7: FINAL SHAREABLE RECAP */}
          {slide === 7 && (
            <div className="space-y-5 pointer-events-auto">
              <div className="flex items-center justify-between anim-pop">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    {data.monthLabel} Recap
                  </div>
                  <h2 className="text-2xl font-black tracking-tight">
                    {data.personaEmoji} {data.personaTitle}
                  </h2>
                </div>
                <div className="text-right text-[11px] text-white/75 font-semibold">
                  <div>{data.studentName}</div>
                </div>
              </div>

              <div
                className="grid grid-cols-2 gap-3 anim-pop"
                style={{ animationDelay: "0.14s" }}
              >
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                    Total Spent
                  </div>
                  <div className="text-xl font-black tabular-nums mt-0.5">
                    {formatMoney(data.totalSpent, "INR")}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                    #1 Spot
                  </div>
                  <div className="text-base font-black truncate mt-1">
                    {data.topMerchant.name}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                    Delivery Fees
                  </div>
                  <div className="text-xl font-black tabular-nums text-orange-300 mt-0.5">
                    {formatMoney(data.deliveryFeesPaid, "INR")}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                    Emergency Jar
                  </div>
                  <div className="text-xl font-black tabular-nums text-sky-300 mt-0.5">
                    {formatMoney(data.emergencyBufferProtected, "INR")}
                  </div>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-2.5 pt-2 anim-pop no-print"
                style={{ animationDelay: "0.3s" }}
              >
                <button
                  onClick={copySummary}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-white text-slate-950 font-extrabold text-sm hover:bg-emerald-200 transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Share Card
                    </>
                  )}
                </button>
                <button
                  onClick={replay}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-sm transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Replay
                </button>
              </div>

              <div
                className="flex items-center justify-between pt-2 border-t border-white/15 text-[11px] text-white/70 anim-pop no-print"
                style={{ animationDelay: "0.42s" }}
              >
                <Link
                  href="/alternatives"
                  className="inline-flex items-center gap-1 hover:text-white font-semibold"
                >
                  <Store className="w-3.5 h-3.5" />
                  Compare Gazebo / NS / Kunti
                </Link>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 hover:text-white font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Save PDF
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prev / Next Story Nav */}
        <div className="relative z-20 px-6 pb-5 flex items-center justify-between no-print">
          <button
            onClick={prevSlide}
            disabled={slide === 0}
            className="inline-flex items-center gap-1 text-xs font-bold px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSlide(idx);
                  setProgress(0);
                }}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slide ? "w-5 bg-white" : "w-1.5 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <button
            onClick={nextSlide}
            disabled={slide === TOTAL_SLIDES - 1}
            className="inline-flex items-center gap-1 text-xs font-bold px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
