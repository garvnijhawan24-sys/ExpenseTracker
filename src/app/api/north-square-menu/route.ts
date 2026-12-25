import { NextResponse } from "next/server";
import {
  NORTH_SQUARE_MENU_ITEMS,
  NORTH_SQUARE_SHOPS,
  searchNorthSquareMenu,
} from "@/lib/north-square-menu";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const shop = searchParams.get("shop") || "all";

  return NextResponse.json({
    shops: NORTH_SQUARE_SHOPS,
    totalItems: NORTH_SQUARE_MENU_ITEMS.length,
    items: searchNorthSquareMenu(query, shop),
  });
}
