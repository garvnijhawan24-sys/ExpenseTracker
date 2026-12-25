import { NextResponse } from "next/server";
import { GAZEBO_MENU_ITEMS, GAZEBO_SHOPS, searchGazeboMenu } from "@/lib/gazebo-menu";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const shop = searchParams.get("shop") || "all";

  return NextResponse.json({
    shops: GAZEBO_SHOPS,
    totalItems: GAZEBO_MENU_ITEMS.length,
    items: searchGazeboMenu(query, shop),
  });
}
