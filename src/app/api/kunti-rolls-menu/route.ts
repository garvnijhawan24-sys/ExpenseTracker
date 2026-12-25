import { NextResponse } from "next/server";
import {
  KUNTI_CATEGORIES,
  KUNTI_CONTACTS,
  KUNTI_ROLLS_MENU_ITEMS,
  searchKuntiRollsMenu,
} from "@/lib/kunti-rolls-menu";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";

  return NextResponse.json({
    categories: KUNTI_CATEGORIES,
    contacts: KUNTI_CONTACTS,
    totalItems: KUNTI_ROLLS_MENU_ITEMS.length,
    items: searchKuntiRollsMenu(query, category),
  });
}
