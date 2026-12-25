"use client";

import React, { useEffect, useState } from "react";
import {
  Bus,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  Star,
  Store,
  Train,
  UtensilsCrossed,
} from "lucide-react";
import { PLATFORM_COLORS } from "@/lib/constants";
import { FoodOffer, TransitComparison } from "@/lib/types";
import { GazeboMenuItem } from "@/lib/gazebo-menu";
import { NorthSquareMenuItem } from "@/lib/north-square-menu";
import { KuntiRollItem } from "@/lib/kunti-rolls-menu";

type Tab = "food" | "gazebo" | "north-square" | "kunti" | "transit";

interface GazeboShopMeta {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  note?: string;
}

interface FoodPresetChip {
  id: string;
  label: string;
  emoji: string;
}

interface TransitPresetChip {
  id: string;
  name: string;
  distanceKm: number;
}

export default function AlternativesPage() {
  const [tab, setTab] = useState<Tab>("food");

  // Food compare state
  const [foodQuery, setFoodQuery] = useState("shawarma");
  const [foodSort, setFoodSort] = useState<"value" | "price" | "rating">("value");
  const [foodPresets, setFoodPresets] = useState<FoodPresetChip[]>([]);
  const [foodOffers, setFoodOffers] = useState<FoodOffer[]>([]);
  const [foodNote, setFoodNote] = useState("");
  const [foodLabel, setFoodLabel] = useState("Chicken Shawarma");
  const [foodLoading, setFoodLoading] = useState(false);

  // Gazebo menu browser state
  const [gazeboShops, setGazeboShops] = useState<GazeboShopMeta[]>([]);
  const [gazeboItems, setGazeboItems] = useState<GazeboMenuItem[]>([]);
  const [gazeboTotal, setGazeboTotal] = useState(0);
  const [gazeboShopFilter, setGazeboShopFilter] = useState("all");
  const [gazeboSearch, setGazeboSearch] = useState("");
  const [gazeboLoading, setGazeboLoading] = useState(false);

  // North Square menu browser state
  const [nsShops, setNsShops] = useState<GazeboShopMeta[]>([]);
  const [nsItems, setNsItems] = useState<NorthSquareMenuItem[]>([]);
  const [nsTotal, setNsTotal] = useState(0);
  const [nsShopFilter, setNsShopFilter] = useState("all");
  const [nsSearch, setNsSearch] = useState("");
  const [nsLoading, setNsLoading] = useState(false);

  // Kunti Rolls menu browser state
  const [kuntiCats, setKuntiCats] = useState<string[]>([]);
  const [kuntiContacts, setKuntiContacts] = useState<string[]>([]);
  const [kuntiItems, setKuntiItems] = useState<KuntiRollItem[]>([]);
  const [kuntiTotal, setKuntiTotal] = useState(0);
  const [kuntiCatFilter, setKuntiCatFilter] = useState("all");
  const [kuntiSearch, setKuntiSearch] = useState("");
  const [kuntiLoading, setKuntiLoading] = useState(false);

  // Transit state
  const [destQuery, setDestQuery] = useState("tambaram");
  const [transitPresets, setTransitPresets] = useState<TransitPresetChip[]>([]);
  const [transitResult, setTransitResult] = useState<TransitComparison | null>(null);
  const [transitMessage, setTransitMessage] = useState("");
  const [transitLoading, setTransitLoading] = useState(false);

  const loadFood = async (q = foodQuery, sort = foodSort) => {
    setFoodLoading(true);
    try {
      const res = await fetch(
        `/api/food-compare?q=${encodeURIComponent(q)}&sort=${encodeURIComponent(sort)}`
      );
      const d = await res.json();
      setFoodOffers(d.offers || []);
      setFoodPresets(d.presets || []);
      setFoodNote(d.note || "");
      setFoodLabel(d.matchedLabel || q);
    } finally {
      setFoodLoading(false);
    }
  };

  const loadTransit = async (dest = destQuery) => {
    setTransitLoading(true);
    setTransitMessage("");
    try {
      const res = await fetch(`/api/transit-compare?destination=${encodeURIComponent(dest)}`);
      const d = await res.json();
      setTransitResult(d.result || null);
      setTransitPresets(d.presets || []);
      if (d.message) setTransitMessage(d.message);
    } finally {
      setTransitLoading(false);
    }
  };

  const loadGazeboMenu = async (q = gazeboSearch, shop = gazeboShopFilter) => {
    setGazeboLoading(true);
    try {
      const res = await fetch(
        `/api/gazebo-menu?q=${encodeURIComponent(q)}&shop=${encodeURIComponent(shop)}`
      );
      const d = await res.json();
      setGazeboShops(d.shops || []);
      setGazeboItems(d.items || []);
      setGazeboTotal(d.totalItems || 0);
    } finally {
      setGazeboLoading(false);
    }
  };

  const loadNorthSquareMenu = async (q = nsSearch, shop = nsShopFilter) => {
    setNsLoading(true);
    try {
      const res = await fetch(
        `/api/north-square-menu?q=${encodeURIComponent(q)}&shop=${encodeURIComponent(shop)}`
      );
      const d = await res.json();
      setNsShops(d.shops || []);
      setNsItems(d.items || []);
      setNsTotal(d.totalItems || 0);
    } finally {
      setNsLoading(false);
    }
  };

  const loadKuntiMenu = async (q = kuntiSearch, category = kuntiCatFilter) => {
    setKuntiLoading(true);
    try {
      const res = await fetch(
        `/api/kunti-rolls-menu?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
      );
      const d = await res.json();
      setKuntiCats(d.categories || []);
      setKuntiContacts(d.contacts || []);
      setKuntiItems(d.items || []);
      setKuntiTotal(d.totalItems || 0);
    } finally {
      setKuntiLoading(false);
    }
  };

  useEffect(() => {
    loadFood("shawarma", "value");
    loadGazeboMenu("", "all");
    loadNorthSquareMenu("", "all");
    loadKuntiMenu("", "all");
    loadTransit("tambaram");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Food &amp; Transit
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Compare campus menus &amp; delivery platforms, or find the cheapest route across Chennai.
        </p>
      </div>

      {/* 5 Tabs */}
      <div className="inline-flex p-1.5 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex-wrap gap-1">
        {[
          { id: "food" as Tab, label: "Food Compare", icon: UtensilsCrossed },
          { id: "gazebo" as Tab, label: `Gazebo (${gazeboTotal || "..."})`, icon: Store },
          { id: "north-square" as Tab, label: `North Square (${nsTotal || "..."})`, icon: Store },
          { id: "kunti" as Tab, label: `Kunti Rolls (${kuntiTotal || "..."})`, icon: Store },
          { id: "transit" as Tab, label: "Cheapest Transit", icon: Train },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ============================== */}
      {/* TAB 1: FOOD PLATFORM COMPARE   */}
      {/* ============================== */}
      {tab === "food" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadFood(foodQuery, foodSort);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={foodQuery}
                  onChange={(e) => setFoodQuery(e.target.value)}
                  placeholder="Craving something? e.g., Shawarma, Biryani, Momos, Cold Coffee..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <select
                value={foodSort}
                onChange={(e) => {
                  const s = e.target.value as "value" | "price" | "rating";
                  setFoodSort(s);
                  loadFood(foodQuery, s);
                }}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold bg-white text-slate-700"
              >
                <option value="value">Sort: Best Value (Price + Review)</option>
                <option value="price">Sort: Lowest Checkout Price</option>
                <option value="rating">Sort: Highest Rated</option>
              </select>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-sm transition"
              >
                Compare
              </button>
            </form>

            {/* Quick Dish Chips */}
            <div className="flex flex-wrap gap-2">
              {foodPresets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setFoodQuery(p.id);
                    loadFood(p.id, foodSort);
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                    foodQuery.toLowerCase() === p.id
                      ? "bg-orange-50 text-orange-700 border-orange-300"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>{p.emoji}</span>
                  {p.label}
                </button>
              ))}
            </div>

            {foodNote && (
              <p className="text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                <strong className="text-slate-700">Estimated comparison for {foodLabel}:</strong>{" "}
                {foodNote}
              </p>
            )}
          </div>

          {foodLoading ? (
            <div className="text-sm text-slate-400">Comparing checkout totals...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {foodOffers.map((o) => {
                const maxTotal = Math.max(...foodOffers.map((x) => x.effectiveTotal));
                const savingVsMax = Math.max(0, maxTotal - o.effectiveTotal);
                return (
                  <div
                    key={o.id}
                    className={`rounded-2xl bg-white border p-5 shadow-xs flex flex-col justify-between transition ${
                      o.badge === "Best Value"
                        ? "border-emerald-400 ring-1 ring-emerald-200"
                        : "border-slate-200/80"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                              PLATFORM_COLORS[o.platform] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {o.platform}
                          </span>
                          {o.priceSource === "verified-menu" && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-600 text-white">
                              Verified Menu
                            </span>
                          )}
                        </div>
                        {o.badge && (
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              o.badge === "Best Value"
                                ? "bg-emerald-600 text-white"
                                : o.badge === "Cheapest"
                                  ? "bg-teal-100 text-teal-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {o.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900 mt-3 leading-snug">
                        {o.itemName}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{o.restaurant}</p>

                      <div className="mt-3 flex items-center gap-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {o.rating.toFixed(1)} ({o.reviewsCount})
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          {o.etaMins} min
                        </span>
                        <span className="ml-auto font-bold text-indigo-700 tabular-nums">
                          Score {o.valueScore}/100
                        </span>
                      </div>

                      {/* Effective Checkout Breakdown */}
                      <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1">
                        <div className="flex justify-between text-slate-600">
                          <span>Base item price</span>
                          <span className="tabular-nums">₹{o.basePrice}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Delivery + Platform + Pack</span>
                          <span className="tabular-nums">
                            {o.deliveryFee + o.platformFee + o.packagingFee === 0
                              ? "₹0 (Free!)"
                              : `+₹${o.deliveryFee + o.platformFee + o.packagingFee}`}
                          </span>
                        </div>
                        {o.discount > 0 && (
                          <div className="flex justify-between text-emerald-700 font-medium">
                            <span>Coupon {o.couponCode ? `(${o.couponCode})` : ""}</span>
                            <span className="tabular-nums">−₹{o.discount}</span>
                          </div>
                        )}
                        <div className="pt-1.5 border-t border-slate-200 flex justify-between items-baseline">
                          <span className="font-bold text-slate-900">Est. Checkout Total</span>
                          <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                            ₹{o.effectiveTotal}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {savingVsMax > 0
                          ? `Saves ₹${savingVsMax} vs priciest`
                          : "Highest price option"}
                      </span>
                      {o.platform === "Gazebo" ? (
                        <button
                          type="button"
                          onClick={() => setTab("gazebo")}
                          className="text-[11px] font-bold text-teal-700 hover:underline"
                        >
                          View Gazebo menu →
                        </button>
                      ) : o.platform === "North Square" ? (
                        <button
                          type="button"
                          onClick={() => setTab("north-square")}
                          className="text-[11px] font-bold text-sky-700 hover:underline"
                        >
                          View North Square →
                        </button>
                      ) : o.platform === "Kunti Rolls" ? (
                        <button
                          type="button"
                          onClick={() => setTab("kunti")}
                          className="text-[11px] font-bold text-amber-800 hover:underline"
                        >
                          View Kunti menu →
                        </button>
                      ) : (
                        <a
                          href={o.deepLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 hover:text-indigo-700 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-200 transition"
                        >
                          Check live
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================== */}
      {/* TAB 2: FULL GAZEBO MENU        */}
      {/* ============================== */}
      {tab === "gazebo" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-teal-900 to-emerald-900 text-white p-5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-200 bg-white/10 px-2.5 py-0.5 rounded-full">
              <Store className="w-3.5 h-3.5" />
              Verified from Uploaded Menu Photos
            </div>
            <h2 className="text-xl font-extrabold mt-2">
              Complete VIT Chennai Gazebo Price List
            </h2>
            <p className="text-xs text-teal-100 mt-1">
              {gazeboTotal} items transcribed directly from your 5 menu board photos across 4 Gazebo shops. Click <strong>Compare Online</strong> on any dish to stack its real Gazebo price against Swiggy, Zomato, EatSure &amp; Magicpin.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadGazeboMenu(gazeboSearch, gazeboShopFilter);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={gazeboSearch}
                  onChange={(e) => {
                    setGazeboSearch(e.target.value);
                    loadGazeboMenu(e.target.value, gazeboShopFilter);
                  }}
                  placeholder="Search shawarma, benne dosai, momos, waffle, boba, pav bhaji, maggi..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                />
              </div>
              <span className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200 shrink-0">
                {gazeboItems.length} shown
              </span>
            </form>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setGazeboShopFilter("all");
                  loadGazeboMenu(gazeboSearch, "all");
                }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                  gazeboShopFilter === "all"
                    ? "bg-teal-700 text-white border-teal-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                All 4 Shops
              </button>
              {gazeboShops.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => {
                    setGazeboShopFilter(shop.id);
                    loadGazeboMenu(gazeboSearch, shop.id);
                  }}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                    gazeboShopFilter === shop.id
                      ? "bg-teal-700 text-white border-teal-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {shop.shortName}
                </button>
              ))}
            </div>
          </div>

          {gazeboLoading ? (
            <div className="text-sm text-slate-400">Loading Gazebo menu...</div>
          ) : gazeboItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              No menu items matched &ldquo;{gazeboSearch}&rdquo;.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                    <tr>
                      <th className="py-3 px-4">Item</th>
                      <th className="py-3 px-4">Shop</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Gazebo Price</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {gazeboItems.map((item) => (
                      <tr key={item.id} className="hover:bg-teal-50/40 transition">
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {item.shopName}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 whitespace-nowrap">
                            {item.section}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{item.price}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setFoodQuery(item.name);
                              setTab("food");
                              loadFood(item.name, "value");
                            }}
                            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-orange-500 text-white transition"
                          >
                            Compare Online →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================== */}
      {/* TAB 3: FULL NORTH SQUARE MENU  */}
      {/* ============================== */}
      {tab === "north-square" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-sky-900 to-indigo-900 text-white p-5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200 bg-white/10 px-2.5 py-0.5 rounded-full">
              <Store className="w-3.5 h-3.5" />
              Verified from Uploaded Menu Photos
            </div>
            <h2 className="text-xl font-extrabold mt-2">
              Complete VIT Chennai North Square Price List
            </h2>
            <p className="text-xs text-sky-100 mt-1">
              {nsTotal} items transcribed directly from your 4 menu board photos across Alpha Menu, SRI&apos;S Menu &amp; Hot &amp; Cool. Click <strong>Compare Online</strong> on any dish to compare against Gazebo, Swiggy, Zomato, EatSure &amp; Magicpin.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadNorthSquareMenu(nsSearch, nsShopFilter);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={nsSearch}
                  onChange={(e) => {
                    setNsSearch(e.target.value);
                    loadNorthSquareMenu(e.target.value, nsShopFilter);
                  }}
                  placeholder="Search alpha shawarma, biriyani, pasta, loaded fries, momos, lassi, maggi..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>
              <span className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-sky-50 text-sky-800 text-xs font-bold border border-sky-200 shrink-0">
                {nsItems.length} shown
              </span>
            </form>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setNsShopFilter("all");
                  loadNorthSquareMenu(nsSearch, "all");
                }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                  nsShopFilter === "all"
                    ? "bg-sky-700 text-white border-sky-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                All 3 Shops
              </button>
              {nsShops.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => {
                    setNsShopFilter(shop.id);
                    loadNorthSquareMenu(nsSearch, shop.id);
                  }}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                    nsShopFilter === shop.id
                      ? "bg-sky-700 text-white border-sky-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {shop.shortName}
                </button>
              ))}
            </div>
          </div>

          {nsLoading ? (
            <div className="text-sm text-slate-400">Loading North Square menu...</div>
          ) : nsItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              No menu items matched &ldquo;{nsSearch}&rdquo;.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                    <tr>
                      <th className="py-3 px-4">Item</th>
                      <th className="py-3 px-4">Shop</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">North Square Price</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {nsItems.map((item) => (
                      <tr key={item.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {item.shopName}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 whitespace-nowrap">
                            {item.section}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{item.price}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setFoodQuery(item.name);
                              setTab("food");
                              loadFood(item.name, "value");
                            }}
                            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-orange-500 text-white transition"
                          >
                            Compare Online →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================== */}
      {/* TAB 4: FULL KUNTI ROLLS MENU   */}
      {/* ============================== */}
      {tab === "kunti" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-amber-900 to-orange-900 text-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200 bg-white/10 px-2.5 py-0.5 rounded-full">
                <Store className="w-3.5 h-3.5" />
                Verified from Uploaded Menu Photo
              </div>
              {kuntiContacts.length > 0 && (
                <span className="text-[11px] font-mono bg-white/15 px-2.5 py-1 rounded-full">
                  📞 {kuntiContacts.join(" • ")}
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold mt-2">
              Kunti Kolkata Rolls — Complete Price List
            </h2>
            <p className="text-xs text-amber-100 mt-1">
              {kuntiTotal} verified roll variants across Chicken, Paneer, Mushroom, Egg, Liver &amp; Veg Delight. Tap <strong>Compare Online</strong> on any roll to stack it against Gazebo, North Square, Swiggy, Zomato &amp; EatSure.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadKuntiMenu(kuntiSearch, kuntiCatFilter);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={kuntiSearch}
                  onChange={(e) => {
                    setKuntiSearch(e.target.value);
                    loadKuntiMenu(e.target.value, kuntiCatFilter);
                  }}
                  placeholder="Search chicken roll, dbl egg, chilli chicken, paneer, mushroom, liver..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </div>
              <span className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-amber-50 text-amber-900 text-xs font-bold border border-amber-200 shrink-0">
                {kuntiItems.length} shown
              </span>
            </form>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setKuntiCatFilter("all");
                  loadKuntiMenu(kuntiSearch, "all");
                }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                  kuntiCatFilter === "all"
                    ? "bg-amber-700 text-white border-amber-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                All Categories
              </button>
              {kuntiCats.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setKuntiCatFilter(cat);
                    loadKuntiMenu(kuntiSearch, cat);
                  }}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                    kuntiCatFilter === cat
                      ? "bg-amber-700 text-white border-amber-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {kuntiLoading ? (
            <div className="text-sm text-slate-400">Loading Kunti Rolls menu...</div>
          ) : kuntiItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              No rolls matched &ldquo;{kuntiSearch}&rdquo;.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                    <tr>
                      <th className="py-3 px-4">Roll Item</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Kunti Price</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {kuntiItems.map((item) => (
                      <tr key={item.id} className="hover:bg-amber-50/40 transition">
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 whitespace-nowrap">
                            {item.section}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{item.price}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setFoodQuery(item.name);
                              setTab("food");
                              loadFood(item.name, "value");
                            }}
                            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-orange-500 text-white transition"
                          >
                            Compare Online →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================== */}
      {/* TAB 5: CHEAPEST TRANSIT FINDER */}
      {/* ============================== */}
      {tab === "transit" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-2 rounded-xl">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Origin: VIT Chennai Main Gate (Kelambakkam–Vandalur Rd)</span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadTransit(destQuery);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={destQuery}
                  onChange={(e) => setDestQuery(e.target.value)}
                  placeholder="Where in Chennai? e.g., Tambaram, Central, Airport, Guindy..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition"
              >
                Find Cheapest Route
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {transitPresets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setDestQuery(p.id);
                    loadTransit(p.id);
                  }}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                    destQuery.toLowerCase() === p.id
                      ? "bg-blue-50 text-blue-700 border-blue-300"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {transitMessage && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
              {transitMessage}
            </div>
          )}

          {transitLoading ? (
            <div className="text-sm text-slate-400">Calculating cheapest Chennai routes...</div>
          ) : (
            transitResult && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs text-blue-200 font-semibold uppercase tracking-wider">
                        {transitResult.distanceKm} km from VIT Chennai Gate 1
                      </div>
                      <h2 className="text-xl font-extrabold mt-0.5">
                        → {transitResult.destination}
                      </h2>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15">
                      {transitResult.mode === "gemini" ? "Gemini Route Est." : "VIT Chennai Catalog"}
                    </span>
                  </div>
                  <p className="text-sm text-blue-100 mt-2">{transitResult.tip}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {transitResult.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`rounded-2xl bg-white border p-5 shadow-xs ${
                        opt.badge === "Cheapest"
                          ? "border-emerald-400 ring-1 ring-emerald-200"
                          : "border-slate-200/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            {opt.mode.includes("Train") || opt.mode.includes("Metro") ? (
                              <Train className="w-4 h-4" />
                            ) : (
                              <Bus className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-slate-900 text-sm">{opt.mode}</h3>
                              {opt.badge && (
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    opt.badge === "Cheapest"
                                      ? "bg-emerald-600 text-white"
                                      : opt.badge === "Fastest"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-indigo-100 text-indigo-800"
                                  }`}
                                >
                                  {opt.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">{opt.routeLabel}</p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
                            ₹{opt.estimatedFare}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {opt.durationMins} min • {opt.transfers === 0 ? "Direct" : `${opt.transfers} transfer`}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 bg-slate-50 rounded-xl p-3 border border-slate-100">
                        {opt.steps.map((step, idx) => (
                          <div key={idx} className="text-xs text-slate-700 flex gap-2">
                            <span className="font-bold text-blue-600 shrink-0">{idx + 1}.</span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          Range: ₹{opt.fareMin}–₹{opt.fareMax} • {opt.comfort}
                        </span>
                        {opt.savingVsCab > 0 && (
                          <span className="font-bold text-emerald-700 tabular-nums">
                            Saves ₹{opt.savingVsCab} vs Cab
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

    </div>
  );
}
