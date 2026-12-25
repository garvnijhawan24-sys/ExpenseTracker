export type KuntiCategory =
  | "Chicken"
  | "Egg"
  | "Liver Roll"
  | "Mushroom Roll"
  | "Veg Delight"
  | "Paneer";

export interface KuntiRollItem {
  id: string;
  shopName: string;
  section: KuntiCategory;
  name: string;
  price: number;
}

export const KUNTI_CONTACTS = ["7358504586", "8680896548"];

export const KUNTI_CATEGORIES: KuntiCategory[] = [
  "Chicken",
  "Paneer",
  "Mushroom Roll",
  "Egg",
  "Liver Roll",
  "Veg Delight",
];

function items(section: KuntiCategory, entries: Array<[string, number]>): KuntiRollItem[] {
  return entries.map(([name, price], idx) => ({
    id: `kunti-${section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
    shopName: "Kunti Kolkata Rolls",
    section,
    name,
    price,
  }));
}

export const KUNTI_ROLLS_MENU_ITEMS: KuntiRollItem[] = [
  ...items("Chicken", [
    ["Chicken Roll", 75],
    ["Chicken Schzwan Roll", 85],
    ["Chicken Egg Roll", 90],
    ["Chicken Egg Schzwan Roll", 100],
    ["Chicken Cheese Roll", 95],
    ["Dbl. Egg Chicken Roll", 100],
    ["Dbl. Egg Chicken Schz Roll", 110],
    ["Dbl. Egg Chicken Cheese Roll", 120],
    ["Dbl. Egg Chicken Cheese Schz Roll", 140],
    ["Chicken Egg Cheese Roll", 105],
    ["Chicken Cheese Schz. Roll", 105],
    ["Chicken Dbl. Cheese Roll", 110],
    ["Chicken Egg Dbl. Cheese Roll", 120],
    ["Chicken Egg Cheese Schz. Roll", 130],
    ["Dbl. Chicken Roll", 110],
    ["Dbl. Chicken Schz Roll", 120],
    ["Dbl. Chicken Cheese Roll", 130],
    ["Dbl. Chicken Dbl Cheese Roll", 150],
    ["Dbl. Chicken Dbl Cheese Schz Roll", 160],
    ["Dbl. Chicken Dbl. Egg Roll", 140],
    ["Dbl. Chicken Egg Roll", 130],
    ["Dbl. Chicken Egg Cheese Roll", 150],
    ["Dbl. Chicken Egg Cheese Schz Roll", 160],
    ["Chilli Chicken Roll", 115],
    ["Chilli Chicken Schz Roll", 125],
    ["Chilli Chicken Cheese Roll", 135],
    ["Chilli Chicken Egg Cheese Schz Roll", 155],
    ["Chilli Chicken Cheese Schz Roll", 145],
    ["Chilli Chicken Egg Roll", 130],
    ["Chilli Chicken Egg Cheese Roll", 145],
    ["Dbl. Egg Chilli Chicken Schz Roll", 145],
    ["Dbl. Egg Chilli Chicken Roll", 135],
    ["Dbl. Egg Chilli Chicken Cheese Roll", 150],
    ["Dbl. Chicken Dbl Egg Cheese Roll", 170],
    ["Dbl. Egg Chilli Chicken Cheese Schz Roll", 170],
    ["Dbl. Chicken Dbl Egg Dbl Cheese Roll", 185],
    ["Dbl. Egg Dbl Chilli Chicken Cheese Roll", 190],
    ["Dbl. Egg Dbl Chilli Chicken Dbl Cheese Roll", 210],
  ]),
  ...items("Egg", [
    ["Egg Roll", 50],
    ["Egg Schz Roll", 60],
    ["Double Egg Roll", 60],
    ["Egg Cheese Roll", 70],
    ["Dbl. Egg Cheese Roll", 80],
    ["Dbl. Egg Schz Roll", 70],
    ["Dbl. Egg Cheese Schz Roll", 90],
  ]),
  ...items("Liver Roll", [
    ["Liver Roll", 70],
    ["Liver Cheese Roll", 90],
    ["Liver Egg Roll", 90],
    ["Liver Egg Cheese Roll", 100],
    ["Dbl. Egg Liver Roll", 100],
    ["Liver Egg Cheese Schz Roll", 120],
    ["Dbl. Egg Liver Cheese Roll", 120],
    ["Dbl. Egg Liver Cheese Schz Roll", 130],
  ]),
  ...items("Mushroom Roll", [
    ["Mushroom Roll", 75],
    ["Mushroom Cheese Roll", 90],
    ["Mushroom Egg Schz Roll", 95],
    ["Mushroom Schz Roll", 80],
    ["Mushroom Cheese Schz. Roll", 100],
    ["Dbl. Mushroom Roll", 105],
    ["Dbl. Mushroom Cheese Roll", 125],
    ["Dbl. Mushroom Dbl Cheese Roll", 140],
    ["Dbl. Mushroom Dbl Cheese Schz Roll", 150],
    ["Mushroom Egg Roll", 90],
    ["Mushroom Egg Cheese Roll", 100],
    ["Mushroom Egg Cheese Schz Roll", 120],
    ["Dbl. Egg Mushroom Roll", 100],
    ["Dbl. Egg Mushroom Cheese Roll", 120],
    ["Dbl. Egg Mushroom Cheese Schz Roll", 130],
  ]),
  ...items("Veg Delight", [
    ["Veg Roll", 60],
    ["Veg Schz Roll", 70],
    ["Veg Cheese Roll", 75],
    ["Veg Dbl Cheese Roll", 90],
    ["Veg Dbl Cheese Schz. Roll", 100],
    ["Veg Cheese Schz. Roll", 90],
  ]),
  ...items("Paneer", [
    ["Paneer Roll", 75],
    ["Paneer Schz. Roll", 80],
    ["Paneer Cheese Roll", 90],
    ["Paneer Cheese Schz. Roll", 100],
    ["Paneer Egg Schz. Roll", 95],
    ["Paneer Egg Roll", 90],
    ["Paneer Egg Cheese Roll", 100],
    ["Dbl. Paneer Roll", 105],
    ["Dbl. Paneer Cheese Roll", 125],
    ["Dbl. Paneer Cheese Schz Roll", 135],
    ["Dbl. Paneer Dbl Cheese Roll", 145],
    ["Dbl. Paneer Dbl Cheese Schz Roll", 155],
    ["Dbl. Egg Paneer Roll", 100],
    ["Dbl. Egg Paneer Cheese Roll", 120],
    ["Dbl. Egg Dbl Paneer Roll", 135],
    ["Dbl. Egg Dbl Paneer Cheese Roll", 160],
    ["Dbl. Egg Dbl Paneer Dbl Cheese Roll", 170],
    ["Paneer Egg Cheese Schz. Roll", 125],
    ["Paneer Chilli Roll", 105],
    ["Paneer Chilli Cheese Roll", 130],
    ["Paneer Chilli Cheese Schz Roll", 140],
    ["Dbl. Paneer Chilli Roll", 140],
    ["Dbl. Paneer Chilli Cheese Roll", 150],
    ["Dbl. Paneer Chilli Cheese Schz Roll", 160],
    ["Paneer Chilli Egg Roll", 120],
    ["Paneer Chilli Egg Cheese Roll", 140],
    ["Paneer Chilli Egg Cheese Schz Roll", 150],
  ]),
];

export function searchKuntiRollsMenu(query: string, category?: string): KuntiRollItem[] {
  const q = query.trim().toLowerCase();
  return KUNTI_ROLLS_MENU_ITEMS.filter((item) => {
    if (category && category !== "all" && item.section !== category) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q)
    );
  });
}

export function findBestKuntiRollMatch(query: string): KuntiRollItem | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const exact = KUNTI_ROLLS_MENU_ITEMS.find((i) => i.name.toLowerCase() === q);
  if (exact) return exact;

  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  let bestItem: KuntiRollItem | null = null;
  let bestScore = 0;

  for (const item of KUNTI_ROLLS_MENU_ITEMS) {
    const nameLower = item.name.toLowerCase();
    const secLower = item.section.toLowerCase();
    let score = 0;
    if (nameLower.includes(q)) score += 10;
    if (secLower.includes(q)) score += 4;
    for (const w of words) {
      if (nameLower.includes(w)) score += 3;
      else if (secLower.includes(w)) score += 1;
    }
    if (score > bestScore || (score === bestScore && score > 0 && bestItem && item.price < bestItem.price)) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestScore > 0 ? bestItem : null;
}
