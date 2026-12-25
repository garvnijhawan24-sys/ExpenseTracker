export type NorthSquareShopId = "sris" | "hot-and-cool" | "alpha";

export interface NorthSquareMenuItem {
  id: string;
  shopId: NorthSquareShopId;
  shopName: string;
  section: string;
  name: string;
  price: number;
  note?: string;
}

export const NORTH_SQUARE_SHOPS: Array<{
  id: NorthSquareShopId;
  name: string;
  shortName: string;
  tagline: string;
}> = [
  {
    id: "alpha",
    name: "Alpha Menu (North Square)",
    shortName: "Alpha Menu",
    tagline: "12+ chicken shawarma flavours, fried rice, noodles, biriyani & starters",
  },
  {
    id: "sris",
    name: "SRI'S Menu (North Square)",
    shortName: "SRI'S Menu",
    tagline: "Chaat, snacks, parathas, pasta, fries, momos, fried chicken, pizza & combos",
  },
  {
    id: "hot-and-cool",
    name: "Hot & Cool (North Square)",
    shortName: "Hot & Cool",
    tagline: "Hot drinks, fresh juices, rolls, sandwiches, Maggi, milkshakes & lassi",
  },
];

function items(
  shopId: NorthSquareShopId,
  shopName: string,
  section: string,
  entries: Array<[string, number, string?]>
): NorthSquareMenuItem[] {
  return entries.map(([name, price, note], idx) => ({
    id: `ns-${shopId}-${section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
    shopId,
    shopName,
    section,
    name,
    price,
    note,
  }));
}

export const NORTH_SQUARE_MENU_ITEMS: NorthSquareMenuItem[] = [
  // =============================================
  // 1. ALPHA MENU (North Square)
  // =============================================
  ...items("alpha", "Alpha Menu (North Square)", "Chicken Shawarma (Roll)", [
    ["Regular Shawarma Roll", 90],
    ["BBQ Shawarma Roll", 100],
    ["Chilli Garlic Shawarma Roll", 100],
    ["Chipotle Shawarma Roll", 100],
    ["Mexican Shawarma Roll", 100],
    ["Peri Peri Shawarma Roll", 130],
    ["Melting Cheese Shawarma Roll", 150],
    ["Tandoori Shawarma Roll", 130],
    ["Schezwan Shawarma Roll", 130],
    ["Thousand Island Shawarma Roll", 130],
    ["Hot and Spicy Shawarma Roll", 130],
    ["Jumbo Shawarma", 200],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Chicken Shawarma (Plate)", [
    ["Regular Shawarma Plate", 150],
    ["BBQ Shawarma Plate", 160],
    ["Chilli Garlic Shawarma Plate", 160],
    ["Chipotle Shawarma Plate", 160],
    ["Mexican Shawarma Plate", 180],
    ["Peri Peri Shawarma Plate", 180],
    ["Melting Cheese Shawarma Plate", 190],
    ["Tandoori Shawarma Plate", 180],
    ["Schezwan Shawarma Plate", 170],
    ["Thousand Island Shawarma Plate", 160],
    ["Hot and Spicy Shawarma Plate", 150],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Chicken Shawarma (Special Roll)", [
    ["Regular Shawarma Spl Roll", 140],
    ["BBQ Shawarma Spl Roll", 150],
    ["Chilli Garlic Shawarma Spl Roll", 150],
    ["Chipotle Shawarma Spl Roll", 150],
    ["Mexican Shawarma Spl Roll", 150],
    ["Peri Peri Shawarma Spl Roll", 170],
    ["Melting Cheese Shawarma Spl Roll", 150],
    ["Tandoori Shawarma Spl Roll", 160],
    ["Schezwan Shawarma Spl Roll", 150],
    ["Thousand Island Shawarma Spl Roll", 160],
    ["Hot and Spicy Shawarma Spl Roll", 160],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Chicken Shawarma (Special Plate)", [
    ["Regular Shawarma Spl Plate", 170],
    ["BBQ Shawarma Spl Plate", 190],
    ["Chilli Garlic Shawarma Spl Plate", 180],
    ["Chipotle Shawarma Spl Plate", 190],
    ["Mexican Shawarma Spl Plate", 170],
    ["Peri Peri Shawarma Spl Plate", 180],
    ["Melting Cheese Shawarma Spl Plate", 200],
    ["Tandoori Shawarma Spl Plate", 200],
    ["Schezwan Shawarma Spl Plate", 180],
    ["Thousand Island Shawarma Spl Plate", 190],
    ["Hot and Spicy Shawarma Spl Plate", 200],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Fried Rice & Noodles", [
    ["Chicken Rice (Half)", 85],
    ["Chicken Rice (Full)", 130],
    ["Chicken Noodles (Half)", 85],
    ["Chicken Noodles (Full)", 130],
    ["Egg Noodles", 110],
    ["Egg Rice", 110],
    ["Veg Rice", 100],
    ["Mushroom Rice", 110],
    ["Gobi Rice", 110],
    ["Paneer Rice", 110],
    ["Veg Noodles", 110],
    ["Mushroom Noodles", 110],
    ["Gobi Noodles", 110],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Biriyani & Starters", [
    ["Veg Biriyani", 110],
    ["Egg Biriyani", 100],
    ["Chicken Biriyani", 140],
    ["Chicken Pakoda Biriyani", 140],
    ["65 Biriyani", 148],
    ["Gobi Manchurian", 100],
    ["Mushroom Manchurian", 100],
    ["Paneer Manchurian", 120],
    ["Paneer Chilli", 120],
    ["Mushroom Chilli", 110],
    ["Gobi Chilli", 110],
    ["Chicken Chilli", 140],
    ["Chicken Manchurian", 140],
    ["Chicken 65", 150],
    ["Chicken Pakoda", 130],
    ["Dragon Chicken", 130],
    ["Lollipop", 140],
    ["Pepper Chicken", 150],
    ["Honey Chicken", 160],
    ["Sausage Lollipop", 150],
  ]),
  ...items("alpha", "Alpha Menu (North Square)", "Omelette & Add-ons", [
    ["Bread Omelette", 40],
    ["Cheese Bread Omelette", 50],
    ["Extra Egg", 15],
    ["Extra Chicken", 20],
    ["Double Egg", 30],
    ["Extra Spicy", 30],
  ]),

  // =============================================
  // 2. SRI'S MENU (North Square)
  // =============================================
  ...items("sris", "SRI'S Menu (North Square)", "Veg & Nonveg Snacks", [
    ["Samosa", 20],
    ["Kachori", 25],
    ["Bread Pakoda (1 pc)", 25],
    ["Aloo Bonda", 25],
    ["Veg Patty", 35],
    ["Paneer Patty", 60],
    ["Veg Cutlet", 25],
    ["Paneer Roll (1 Roll)", 75],
    ["Veg Roll (1 Roll)", 60],
    ["Chicken Samosa", 35],
    ["Chicken Roll (1 Roll)", 90],
    ["Chicken Tikka Roll (1 pc)", 120],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Chaat Items", [
    ["Samosa Chat", 60],
    ["Kachori Chat", 60],
    ["Dhai Samosa Chat", 65],
    ["Dhai Kachori Chat", 65],
    ["Dhai Papdi Chat", 65],
    ["Dhai Puri (7 Poories)", 70],
    ["Pani Puri (7 Poories)", 60],
    ["Bhel Puri", 65],
    ["Pav Bhajji", 65],
    ["Mix Chat", 70],
    ["Sev Puri (7 Poories)", 70],
    ["Masala Puri", 60],
    ["Papdi Chaat", 60],
    ["Aloo Papdi (7 Papdi)", 60],
    ["Channa Papdi", 65],
    ["Channa Samosa", 65],
    ["Channa Kachori", 65],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Breakfast & Lunch", [
    ["Roti Sabji (2 roties)", 40],
    ["Roti Sabji + Chicken Curry (2 roties)", 80],
    ["Aloo Paratha (1 pc)", 30],
    ["Gopi Paratha (1 pc)", 40],
    ["Paneer Paratha (1 pc)", 45],
    ["Pav Bhaji (3 pc)", 70],
    ["Chola Bhature", 90],
    ["Veg Combo", 100],
    ["Chicken Combo", 160],
    ["Chilli Parotta", 65],
    ["Veg Briyani with Raitha", 70],
    ["Variety Rice with Fries", 65],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Cool Drinks & Ice Cream", [
    ["Water Bottle", 20],
    ["Malai Lassi", 40],
    ["Rose Milk", 45],
    ["Badam Milk", 60],
    ["Butter Milk", 35],
    ["Lemon Mint", 40],
    ["Single Flavored Ice Cream", 30],
    ["Mix Flavored Ice Cream", 35],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Italian Pasta", [
    ["White Sauce Pasta (Veg)", 110],
    ["Red Sauce Pasta (Veg)", 120],
    ["Yellow Sauce Pasta (Veg)", 110],
    ["Pink Sauce Pasta (Veg)", 120],
    ["Green Sauce Pasta (Veg)", 120],
    ["Tandoori Pasta (Veg)", 120],
    ["Chicken Steak Pasta", 150],
    ["Chicken Meat Ball Pasta", 150],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "French Fries", [
    ["Tandoori Cheese Fries", 95],
    ["BBQ Cheese Fries", 95],
    ["Mayo French Fries", 95],
    ["Thousand Island Fries", 95],
    ["Mexican French Fries", 95],
    ["Chipotle French Fries", 95],
    ["Peri Peri French Fries", 95],
    ["Honey Chilli French Fries", 95],
    ["Chicken Loaded Fries", 170],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Momos", [
    ["Veg Dumpling Momos (6 pc)", 70],
    ["Paneer Dumpling Momos (6 pc)", 95],
    ["Paneer Tikka Momos (6 pc)", 95],
    ["Chicken Tikka Momos (6 pc)", 125],
    ["Chicken Dumpling Momos (6 pc)", 125],
    ["Prawn Dumpling Momo (6 pc)", 150],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Fried Veg & Non-Veg", [
    ["Veg Nuggets (5 pc)", 80],
    ["Veg Cheese Balls (5 pc)", 90],
    ["Chicken Nuggets (5 pc)", 110],
    ["Chicken Cheese Ball (5 pc)", 100],
    ["Fried Chicken Strips Bucket (6 pc)", 150],
    ["Fried Chicken Strips Bucket (12 pc)", 300],
    ["Crispy Leg (5 pc)", 299],
    ["Eight PC Fried Chicken Bucket", 450],
  ]),
  ...items("sris", "SRI'S Menu (North Square)", "Pizza & Combos", [
    ["Veg Pizza", 90],
    ["Non Veg Pizza", 140],
    ["Veg Burger + Fries + Coke Combo", 140],
    ["Chicken Burger + Chicken Loaded Fries + Pepsi", 160],
  ]),

  // =============================================
  // 3. HOT & COOL (North Square)
  // =============================================
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Hot Beverages & Soup", [
    ["Coffee", 15],
    ["Tea", 15],
    ["Boost", 40],
    ["Badam Milk", 40],
    ["Hot Chocolate", 40],
    ["Soup (Veg/Tomato)", 50],
    ["Chicken Soup", 70],
  ]),
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Fresh Juice", [
    ["Lemon Juice", 30],
    ["Lemon Soda", 40],
    ["Nannari Sarbath", 40],
    ["Sugarcane Juice", 40],
    ["Watermelon Juice", 50],
    ["Muskmelon Juice", 50],
    ["Orange Juice", 60],
    ["Carrot Juice", 50],
    ["Beetroot Juice", 50],
    ["Pineapple Juice", 70],
    ["Mango Juice", 70],
    ["Apple Juice", 80],
    ["Pomegranate Juice", 80],
    ["Chikku Juice", 80],
    ["Dragon Fruit Juice", 100],
    ["Lychee Juice", 100],
  ]),
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Rolls & Sandwiches", [
    ["Veg Roll", 40],
    ["Chicken Roll", 60],
    ["Egg Roll", 75],
    ["Chilly Cheese Sandwich", 80],
    ["Spl Grill Sandwich", 100],
  ]),
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Maggi & Snacks", [
    ["Veg Maggie (Full)", 70],
    ["Veg Maggie (Half)", 35],
    ["Cheese Maggie (Full)", 90],
    ["Cheese Maggie (Half)", 55],
    ["Egg Maggie (Full)", 90],
    ["Egg Maggie (Half)", 55],
    ["Veg Puff", 20],
    ["Egg Puff", 25],
    ["Chicken Puff", 30],
    ["Samosa", 30],
    ["Sweet Corn", 50],
    ["Spring Potato", 60],
    ["Sambar Rice", 70],
    ["Curd Rice", 60],
  ]),
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Milkshakes", [
    ["Oreo Milkshake", 60],
    ["Brownie Milkshake", 60],
    ["Chocolate Milkshake", 60],
    ["Vanilla Milkshake", 60],
    ["Bourbon Shake", 60],
    ["Mango Milkshake", 70],
    ["Pineapple Milkshake", 70],
    ["Strawberry Milkshake", 80],
    ["Pomegranate Milkshake", 80],
    ["Chikku Milkshake", 80],
    ["Dragon Fruit Milkshake", 100],
    ["Lychee Milkshake", 100],
    ["Dry Fruit Shake", 100],
  ]),
  ...items("hot-and-cool", "Hot & Cool (North Square)", "Lassi", [
    ["Salted Lassi", 50],
    ["Sweet Lassi", 50],
    ["Mint Lassi", 60],
    ["Rose Lassi", 60],
    ["Orange Lassi", 70],
    ["Mango Lassi", 70],
    ["Banana Lassi", 70],
    ["Strawberry Lassi", 70],
    ["Chocolate Lassi", 90],
    ["Kesar Pista Lassi", 90],
    ["Saffron Lassi", 90],
  ]),
];

export function searchNorthSquareMenu(query: string, shopFilter?: string): NorthSquareMenuItem[] {
  const q = query.trim().toLowerCase();
  return NORTH_SQUARE_MENU_ITEMS.filter((item) => {
    if (shopFilter && shopFilter !== "all" && item.shopId !== shopFilter) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      item.shopName.toLowerCase().includes(q)
    );
  });
}

export function findBestNorthSquareMatch(query: string): NorthSquareMenuItem | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const exact = NORTH_SQUARE_MENU_ITEMS.find((i) => i.name.toLowerCase() === q);
  if (exact) return exact;

  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  let bestItem: NorthSquareMenuItem | null = null;
  let bestScore = 0;

  for (const item of NORTH_SQUARE_MENU_ITEMS) {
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
