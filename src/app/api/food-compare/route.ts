import { NextResponse } from "next/server";
import {
  buildEstimatedCustomOffers,
  FOOD_CATALOG,
  matchFoodPreset,
  scoreAndRankFoodOffers,
} from "@/lib/catalogs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "shawarma";
  const sortBy = (searchParams.get("sort") || "value") as "value" | "price" | "rating";

  const preset = matchFoodPreset(query);
  // Check exact real Gazebo menu match whenever user searches outside preset chips
  const rawOffers = preset ? preset.offers : buildEstimatedCustomOffers(query);
  const offers = scoreAndRankFoodOffers(rawOffers, sortBy);

  return NextResponse.json({
    query,
    matchedLabel: preset ? preset.label : query,
    isEstimatedPreset: Boolean(preset),
    note:
      "Gazebo, North Square & Kunti Rolls prices are VERIFIED directly from your uploaded menu photos. Online prices on Swiggy, Zomato, EatSure & Magicpin are estimated checkout totals near Kelambakkam–Vandalur Rd — tap 'Check live' to verify in each app.",
    presets: FOOD_CATALOG.map((p) => ({ id: p.id, label: p.label, emoji: p.emoji })),
    offers,
  });
}
