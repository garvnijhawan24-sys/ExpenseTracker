"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  ScanLine,
  Settings,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { VitEmailGate } from "./VitEmailGate";
import { ThemeToggle } from "./ThemeProvider";
import { VitAccountSummary } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/scan", label: "Scan Receipt", icon: ScanLine },
  { href: "/expenses", label: "Expenses", icon: ReceiptText },
  { href: "/alternatives", label: "Food & Transit", icon: UtensilsCrossed },
  { href: "/perks", label: "Student Perks", icon: Gift },
  { href: "/wrapped", label: "Wrapped", icon: Sparkles },
  { href: "/settings", label: "Set Budget", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [account, setAccount] = useState<VitAccountSummary | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        setGoogleClientId(d?.googleClientId || null);
        if (d?.authenticated && d?.account) {
          setAccount(d.account);
        } else {
          setAccount(null);
        }
      })
      .catch(() => setAccount(null))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleSwitchAccount = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAccount(null);
    setMobileOpen(false);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#090d16]">
        <div className="w-10 h-10 rounded-2xl bg-emerald-600/15 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-emerald-600 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!account) {
    return (
      <VitEmailGate
        googleClientId={googleClientId}
        onVerified={(nextAccount) => setAccount(nextAccount)}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-[#090d16]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 z-30">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="font-extrabold tracking-tight text-slate-900 dark:text-white">
            NexusSpend
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] ${
                    active ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2.5 flex items-center justify-between gap-2">
            <span
              className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate"
              title={account.vitEmail}
            >
              {account.vitEmail}
            </span>
            <button
              onClick={handleSwitchAccount}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition shrink-0"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white dark:bg-slate-900 h-full flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                  NexusSpend
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                {account.vitEmail}
              </span>
              <button
                onClick={handleSwitchAccount}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Clean Top Bar (Desktop & Mobile) with Dark/Light Toggle at Top Right */}
        <header className="sticky top-0 z-20 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden flex items-center gap-1.5 font-extrabold text-sm text-slate-900 dark:text-white">
              <Wallet className="w-4 h-4 text-emerald-600" />
              NexusSpend
            </div>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main
          key={account.vitEmail}
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto pb-24 lg:pb-10"
        >
          {children}
        </main>

        {/* Mobile Bottom Bar */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around h-16 px-2">
          {[
            { href: "/", label: "Home", icon: LayoutDashboard },
            { href: "/scan", label: "Scan", icon: ScanLine },
            { href: "/alternatives", label: "Compare", icon: UtensilsCrossed },
            { href: "/wrapped", label: "Wrapped", icon: Sparkles },
            { href: "/settings", label: "Budget", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-xl text-[10px] font-semibold ${
                  active
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
