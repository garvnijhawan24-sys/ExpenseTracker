"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Wallet } from "lucide-react";
import { VitAccountSummary } from "@/lib/types";
import { ThemeToggle } from "./ThemeProvider";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            hosted_domain?: string;
            auto_select?: boolean;
            ux_mode?: "popup";
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "continue_with";
              shape?: "rectangular" | "pill";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

export function VitEmailGate({
  onVerified,
  googleClientId,
}: {
  onVerified: (account: VitAccountSummary, created: boolean) => void;
  googleClientId?: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const activeClientId =
    (googleClientId || "").trim() ||
    (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

  useEffect(() => {
    if (!activeClientId) return;

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: activeClientId,
        hosted_domain: "vitstudent.ac.in",
        ux_mode: "popup",
        callback: async (response) => {
          if (!response.credential) {
            setError("Google sign-in was cancelled. Please try again.");
            return;
          }
          setGoogleLoading(true);
          setError(null);
          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                credential: response.credential,
                seedDemoData: true,
              }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || "Sign-in failed.");
            }
            onVerified(data.account, Boolean(data.created));
          } catch (err) {
            setError(err instanceof Error ? err.message : "Sign-in failed.");
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill",
        width: 300,
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const existingScript = document.getElementById("google-gis-script");
    if (existingScript) {
      existingScript.addEventListener("load", initGoogleButton);
      return () => existingScript.removeEventListener("load", initGoogleButton);
    }

    const script = document.createElement("script");
    script.id = "google-gis-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    document.head.appendChild(script);
  }, [activeClientId, onVerified]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#090d16] p-4 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl p-8 text-center space-y-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              NexusSpend
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              VIT Chennai Student Budget Tracker
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div
            ref={googleBtnRef}
            className="w-full flex justify-center min-h-[44px]"
          />

          {googleLoading && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Signing in...
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 text-left rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
