import { NextResponse } from "next/server";
import {
  buildTransitComparison,
  TRANSIT_DESTINATIONS,
  VIT_TRANSIT_ORIGIN,
} from "@/lib/catalogs";
import { estimateCustomTransitWithAI } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin") || VIT_TRANSIT_ORIGIN;
  const destination = searchParams.get("destination") || "tambaram";

  const catalogResult = buildTransitComparison(destination);
  if (catalogResult) {
    return NextResponse.json({
      result: { ...catalogResult, origin },
      presets: TRANSIT_DESTINATIONS.map((d) => ({
        id: d.id,
        name: d.name,
        distanceKm: d.distanceKm,
      })),
    });
  }

  // Try Gemini for custom destination outside presets
  const aiResult = await estimateCustomTransitWithAI(origin, destination);
  if (aiResult) {
    return NextResponse.json({
      result: aiResult,
      presets: TRANSIT_DESTINATIONS.map((d) => ({
        id: d.id,
        name: d.name,
        distanceKm: d.distanceKm,
      })),
    });
  }

  return NextResponse.json({
    result: null,
    message:
      "Destination not in quick VIT Chennai presets yet. Choose one of the preset Chennai destinations below, or add GEMINI_API_KEY in .env.local to estimate any custom route!",
    presets: TRANSIT_DESTINATIONS.map((d) => ({
      id: d.id,
      name: d.name,
      distanceKm: d.distanceKm,
    })),
  });
}
