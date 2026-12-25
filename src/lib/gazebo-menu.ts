export type GazeboShopId =
  | "gazebo-bakery"
  | "wajhiyyah"
  | "gazebo-shakes"
  | "gazebo-shawarma";

export interface GazeboMenuItem {
  id: string;
  shopId: GazeboShopId;
  shopName: string;
  section: string;
  name: string;
  price: number;
  note?: string;
}

export const GAZEBO_SHOPS: Array<{
  id: GazeboShopId;
  name: string;
  shortName: string;
  tagline: string;
  note?: string;
}> = [
  {
    id: "gazebo-shawarma",
    name: "Gazebo Shawarma, Chaat & Millet Stall",
    shortName: "Shawarma & Chaat",
    tagline: "Shawarma rolls/plates, chaat, Maggi, millets & puffs",
    note: "No Dalda/Ajinomoto/food colours • Parcel charges extra",
  },
  {
    id: "gazebo-bakery",
    name: "Gazebo Menu (Cafe & Bakery)",
    shortName: "Cafe & Bakery",
    tagline: "Sandwiches, wraps, momos, burgers, pizza, pasta & desserts",
    note: "Extra Packing: ₹5 • Extra Mayo or Cheese: ₹10",
  },
  {
    id: "wajhiyyah",
    name: "Wajhiyyah Foods LLP",
    shortName: "Wajhiyyah Foods",
    tagline: "South Indian breakfast, dosai, biryani, fried rice & kothu parotta",
  },
  {
    id: "gazebo-shakes",
    name: "Gazebo Shakes, Waffles & Mojitos",
    shortName: "Shakes & Waffles",
    tagline: "Milkshakes, Oreo/Brownie/Freak shakes, waffles, mojitos, falooda & boba",
  },
];

function items(
  shopId: GazeboShopId,
  shopName: string,
  section: string,
  entries: Array<[string, number, string?]>
): GazeboMenuItem[] {
  return entries.map(([name, price, note], idx) => ({
    id: `${shopId}-${section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
    shopId,
    shopName,
    section,
    name,
    price,
    note,
  }));
}

export const GAZEBO_MENU_ITEMS: GazeboMenuItem[] = [
  // =============================================
  // 1. GAZEBO MENU (Cafe & Bakery)
  // =============================================
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Sandwiches", [
    ["Veg Cheese Sandwich", 50],
    ["Chilli Cheese Sandwich", 50],
    ["Paneer Cheese Sandwich", 60],
    ["Aloo Tikki Sandwich", 60],
    ["Veg Patty Sandwich", 70],
    ["Egg Mayo Cheese Sandwich", 50],
    ["Chicken Cheese Sandwich", 70],
    ["Chicken Patty Sandwich", 80],
    ["Chicken Sausage Sandwich", 80],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Wraps", [
    ["Paneer Wrap", 80],
    ["Paneer 65 Wrap", 100],
    ["Veg Patty Wrap", 80],
    ["Shredded Chicken Wrap", 90],
    ["Chicken 65 Wrap", 100],
    ["Egg Wrap", 70],
    ["Sausage Wrap", 90],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Snacks", [
    ["Veg Puff", 20],
    ["Samosa", 20],
    ["Egg Puff", 25],
    ["Chicken Puff", 40],
    ["Veg Roll", 40],
    ["French Fries", 60],
    ["Cheese Corn Nuggets", 60],
    ["Chicken Nuggets", 70],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Momos", [
    ["Veg Momos", 60],
    ["Paneer Momos", 70],
    ["Paneer Tikka Momos", 80],
    ["Chicken Momos", 80],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Subs", [
    ["Aloo Tikki Sub", 80],
    ["Paneer Sub", 90],
    ["Chicken Sub", 90],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Burger", [
    ["Veg Burger", 80],
    ["Chicken Burger", 100],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Pizza", [
    ["Veg Pizza", 80],
    ["Chicken Pizza", 100],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Pasta", [
    ["Veg Pasta", 90],
    ["Chicken Pasta", 100],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Noodles", [
    ["Veg Noodles", 80],
    ["Egg Noodles", 90],
    ["Chicken Noodles", 100],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Omelette", [
    ["Omelette", 30],
    ["Bread Omelette", 50],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Desserts", [
    ["Chocolate Truffle", 50],
    ["Chocolate Swiss Roll", 60],
    ["Chocolate Lava", 60],
    ["Chocolate Mousse", 50],
    ["Chocolate Brownie", 60],
    ["D.B.C (Death By Chocolate)", 60],
    ["Banana Bread", 40],
    ["Chocolate Tart", 50],
    ["Chocolate Donut", 50],
    ["Brownie With Ice Cream", 90],
    ["Lava With Ice Cream", 90],
    ["Truffle With Ice Cream", 80],
    ["Swiss Roll With Ice Cream", 90],
    ["Ice Cream Scoop", 40],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Milk Shakes", [
    ["Vanilla Milkshake", 50],
    ["Banana Milkshake", 40],
    ["Butterscotch Milkshake", 60],
    ["Chocolate Milkshake", 60],
    ["Oreo Milkshake", 60],
    ["Strawberry Milkshake", 60],
    ["Cold Coffee", 60],
    ["Cold Coffee + Ice Cream", 90],
    ["Rose Milk", 40],
    ["Cold Boost", 50],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Fresh Juice", [
    ["Lime Juice", 30],
    ["Lime Soda", 40],
    ["Watermelon Juice", 40],
    ["Pineapple Juice", 50],
    ["Orange Juice", 50],
    ["Sweet Lime Juice", 50],
    ["Pomegranate Juice", 60],
    ["Grape Juice", 50],
    ["Musk Melon Juice", 50],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Mocktails", [
    ["Lime Mint Cooler", 40],
    ["Green Apple Mocktail", 50],
    ["Blueberry Mocktail", 50],
    ["Black Currant Mocktail", 50],
    ["Lime & Grape Mocktail", 40],
  ]),
  ...items("gazebo-bakery", "Gazebo Menu (Cafe & Bakery)", "Hot Beverages", [
    ["Tea", 15],
    ["Lemon Tea", 15],
    ["Black Tea", 15],
    ["Coffee", 15],
    ["Black Coffee", 15],
    ["Hot Chocolate", 30],
    ["Hot Boost", 30],
  ]),

  // =============================================
  // 2. WAJHIYYAH FOODS LLP
  // =============================================
  ...items("wajhiyyah", "Wajhiyyah Foods LLP", "New Items", [
    ["Ghee Thattu Idly", 60],
    ["Ghee Thattu Idly with Podi", 70],
    ["Butter Podi Dosai", 100],
    ["Podi Masala Dosai", 100],
    ["Butter Masala Dosai", 110],
    ["Benne Dosai", 120],
    ["Mysore Dosai", 120],
    ["Onion Rava Dosa", 125],
    ["Onion Rava Masala Dosa", 135],
    ["Mysore Masala Dosai", 140],
    ["Egg Laaba", 120],
    ["2 Paratha Chicken Curry", 150],
    ["Chicken Laaba", 150],
    ["Schezwan Chicken Rice", 155],
    ["Schezwan Paneer Rice", 160],
  ]),
  ...items("wajhiyyah", "Wajhiyyah Foods LLP", "Breakfast", [
    ["Vada (Small)", 20],
    ["Idli (2 nos)", 40],
    ["Pongal", 65],
    ["Kitchadi", 65],
    ["Plain Dosai", 65],
    ["Poori Bhaji", 70],
    ["Plain Uthappam", 70],
    ["Onion Dosai", 85],
    ["Masala Dosai", 90],
    ["Butter Dosai", 95],
    ["Chole Bhature", 90],
    ["Podi Dosai", 95],
    ["Egg Dosai", 100],
    ["Ghee Roast Dosai", 110],
    ["Ghee Roast Masala Dosai", 115],
    ["Paneer Dosai", 140],
  ]),
  ...items("wajhiyyah", "Wajhiyyah Foods LLP", "Lunch", [
    ["Chapati", 35],
    ["Gobi 65", 100],
    ["Veg Fried Rice", 115],
    ["Schezwan Veg Rice", 120],
    ["Veg Noodles", 130],
    ["Veg Biriyani", 135],
    ["Paneer Fried Rice", 140],
    ["Chicken Fried Rice", 150],
    ["Chicken Biriyani", 170],
    ["Chicken 65 Biryani", 180],
  ]),
  ...items("wajhiyyah", "Wajhiyyah Foods LLP", "Dinner", [
    ["Veg Fried Rice (Dinner)", 115],
    ["Schezwan Veg Rice (Dinner)", 120],
    ["Veg Noodles (Dinner)", 130],
    ["Paneer Fried Rice (Dinner)", 140],
    ["Chicken Fried Rice (Dinner)", 150],
    ["Chicken 65", 150],
    ["Veg Kothu Parotta", 150],
    ["Egg Kothu Parotta", 150],
    ["Chicken Kothu Parotta", 175],
  ]),

  // =============================================
  // 3. GAZEBO SHAWARMA, CHAAT & MILLET STALL
  // =============================================
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Shawarma", [
    ["Regular Chicken Shawarma Roll", 90],
    ["Regular Plate Shawarma", 110],
    ["Chilli Cheese Regular Roll", 110],
    ["Regular Peri Peri Shawarma Roll", 100],
    ["Spl. Whole Chicken Shawarma Roll", 130],
    ["Chilli Cheese Regular Plate", 140],
    ["Spl. Plate Chicken Shawarma", 150],
    ["Spl. Chilli Cheese Roll", 150],
    ["Spl. Peri Peri Shawarma Plate", 160],
    ["Spl. Chilli Cheese Plate", 170],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Chaat", [
    ["Bhel Poori", 50],
    ["Pani Poori", 50],
    ["Mushroom Fry Masala", 50],
    ["Aloo Chaat", 50],
    ["Vada Pav", 50],
    ["Masala Poori", 60],
    ["Dahi Bhel Poori", 60],
    ["Sev Poori", 60],
    ["Channa Samosa", 60],
    ["Dahi Samosa", 60],
    ["Cutlet Channa", 60],
    ["Pav Bhaji", 80],
    ["Cheese Pav Bhaji", 90],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Snacks", [
    ["Veg Puff (Stall)", 20],
    ["Egg Puff (Stall)", 25],
    ["Chicken Puff (Stall)", 30],
    ["Sundal (Channa)", 40],
    ["Vegetable Cutlet (2 pc)", 30],
    ["Veg Samosa (2 pc)", 30],
    ["Kuzhi Paniyaram (4 pc)", 30],
    ["Keerai Vadai (2 pc)", 30],
    ["Veg Bajji (2 pc)", 30],
    ["Potato Pops", 60],
    ["Spring Potato", 60],
    ["Veg Pakoda", 60],
    ["Chicken Pakoda", 100],
    ["Sweet Corn", 50],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Dosa & Millet", [
    ["Idli (2 nos) - Millet Stall", 50],
    ["Set Dosa", 50],
    ["Adai Dosa (4 Dhalls)", 60],
    ["Curry Leaf Dosa", 60],
    ["Drumstick Leaf Dosa", 60],
    ["Ragi Dosa", 60],
    ["Kambu (Rye) Dosa", 60],
    ["Dhall Podi Dosa (Sesame)", 70],
    ["Egg Dosa", 70],
    ["Millets & Sprouts Veg Sandwich", 80],
    ["Millets & Sprouts Corn Sandwich", 80],
    ["Masala Cheese Toast Sandwich", 90],
    ["Millets & Sprouts Wrap", 70],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Lunch & Soup", [
    ["Sambar Rice", 70],
    ["Curd Rice", 70],
    ["Parotta Veg", 70],
    ["Parotta Chicken", 80],
    ["Vegetable Soup", 60],
    ["Chicken Soup", 80],
    ["Roll", 50],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Maggi Noodles", [
    ["Maggi Flavour Masala Noodles", 70],
    ["Maggi Peri Peri", 80],
    ["Maggi Cheese / Egg", 90],
    ["Maggi Chicken", 100],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Drinks & Juice", [
    ["Tea (Stall)", 15],
    ["Coffee (Stall)", 15],
    ["Filter Coffee", 25],
    ["Badam / Ragi Malt", 30],
    ["Nannari Sarbath", 40],
    ["Buttermilk", 40],
    ["Rosemilk (Stall)", 60],
    ["Sugarcane Juice", 40],
    ["Vazhaithandu Juice", 50],
    ["Carrot Juice", 50],
    ["Beetroot Juice", 50],
  ]),
  ...items("gazebo-shawarma", "Gazebo Shawarma, Chaat & Millet Stall", "Milkshakes & Fruits", [
    ["Pineapple Milkshake", 80],
    ["Banana Milkshake (Stall)", 80],
    ["Strawberry Milkshake (Stall)", 80],
    ["Pomegranate Milkshake", 80],
    ["Chiku Milkshake", 80],
    ["Mango Milkshake", 80],
    ["Watermelon Cut Fruits", 40],
    ["Mixed Cut Fruits", 50],
    ["Ice Cream + Fruits", 70],
  ]),

  // =============================================
  // 4. GAZEBO SHAKES, WAFFLES & MOJITOS
  // =============================================
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Shake Shack", [
    ["Kit Kat It Shake", 70],
    ["Rasmalai Shake", 70],
    ["Bubble Gum Shake", 70],
    ["White House Shake", 70],
    ["Deep Purple Shake", 70],
    ["Chuck Berry Shake", 70],
    ["Pinacolada Shake", 70],
    ["Caramalte Shake", 70],
    ["Tropical Mix Shake", 70],
    ["Crazy Caramel Shake", 70],
    ["Americana Vanilla Shake", 70],
    ["Watermelon Shake", 70],
    ["Sharjah Shake", 90],
    ["Bourbon Shake", 90],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Shake Make", [
    ["Boost Shake", 50],
    ["Belgian Chocolate Shake", 50],
    ["Banana Bonkers Shake", 50],
    ["Ferrero Rocker Shake", 50],
    ["Guava Shake", 50],
    ["Body Cooler Shake", 50],
    ["Snowberry Shake", 50],
    ["Vanilla / Apple Shake", 50],
    ["Musk Melon Shake", 50],
    ["Kiwi Shake", 60],
    ["Kulfi Shake", 60],
    ["Coconut Shake", 60],
    ["Badam Shake", 60],
    ["Pista Shake", 70],
    ["Anjeer Shake", 80],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Oh! Oreo & Brownie Shakes", [
    ["Oreo Shake", 60],
    ["Oreo Boost / N Cream / Choco Oreo", 70],
    ["Oreo Coffee / Banana / Strawberry", 70],
    ["Oreo Brownie Shake", 90],
    ["Nutella Brownie Shake", 90],
    ["Caramel Brownie Shake", 90],
    ["Chocolate Brownie Shake", 90],
    ["Nutella / Coffee Nutella Nerdshake", 90],
    ["Nutella Banana / Choco Chips Nerdshake", 90],
    ["Belgium Chips Cake Shake", 80],
    ["Hazzy Hazelnut Cake Shake", 80],
    ["Hop Scotch Butter Scotch Cake Shake", 80],
    ["Red / Purple / Choco Velvet Shake", 80],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Shakes w/ Ice Cream & Freak Shakes", [
    ["Mohabbat Ka Sharbat", 80],
    ["Koffee / Lychee with Ice Cream", 90],
    ["Monte Carlo Vanilla / Rock Like Indian", 90],
    ["Oreo Mud / Mississippi Mud / Mud Koffee", 100],
    ["Mango Berry / Mango Snow", 100],
    ["Brownie Breeze Freak Shake", 150],
    ["Wizard of Oreos Freak Shake", 150],
    ["Beauty & The Boost Freak Shake", 150],
    ["Chocolate Cowboy Freak Shake", 150],
    ["Red Velvet Vanilla Freak Shake", 150],
    ["The Dark Chocolate Knight Freak Shake", 150],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Waffles & Ice Cream", [
    ["Biscoff Waffle", 100],
    ["Nutella Waffle", 100],
    ["Mix Chocolate Waffle", 100],
    ["Blueberry + Chocolate Waffle", 100],
    ["Strawberry + Chocolate Waffle", 100],
    ["Waffle Bowl", 150],
    ["Nutella Brownie / Scotch Fudge / Biscoff", 120],
    ["Cream Cone Corner (Biscoff/Nutella/Choco)", 60],
    ["Boba Ice Cream (Assorted Flavours)", 60],
    ["Kulfi", 40],
    ["Sinful Brownie / Cream & Cookie", 90],
    ["Death by Chocolate / Butterscotch Fudge", 120],
    ["Dry Fruit Sundae", 120],
    ["Hot Chocolate Fudge", 130],
    ["Fruit Platter w/ Chocolate & Cream", 140],
    ["Magical Softy Swirl (Vanilla/Coco Choco)", 40],
    ["Magical Softy Swirl (Butter Scotch/Mango)", 50],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Lassi, Protein & Fruits", [
    ["Sweet Lassi", 40],
    ["Mango / Banana Lassi", 50],
    ["Blueberry / Rose / Chocolate / Strawberry Lassi", 60],
    ["Fruit / Kesar / Badam Lassi", 70],
    ["Shahi / Dry Fruit Lassi", 80],
    ["Protein Bowl (Coffee/Banana/Fruits)", 120],
    ["Natural Whey Protein", 80],
    ["Whey Protein", 90],
    ["Flavoured Whey Protein", 100],
    ["Fresh Fruit Bowl", 60],
    ["Fruit & Cream", 70],
    ["Fruit Salad with Ice Cream", 90],
    ["Mango Bango / Mania / Berry", 70],
    ["Mango Mastani", 90],
    ["Lychee Special Combos", 90],
    ["Avocado Special Shakes", 80],
    ["Freyo Fruits Combos", 90],
    ["Wicked Snow Flakes", 80],
  ]),
  ...items("gazebo-shakes", "Gazebo Shakes, Waffles & Mojitos", "Mojitos, Coffee & Boba Cans", [
    ["Chilled Mojitos (Watermelon/Mango/Lychee)", 70],
    ["Fruit Mocktails (BMW/Healthy Berry/Havana)", 80],
    ["De-Tox with Basil", 70],
    ["Indian Coolers (Rooh/Lychee/Pulpy Grapes)", 50],
    ["Fresh Lime", 30],
    ["Jal Jeera / Fresh Lime Soda", 40],
    ["Forrest Mint / Carrot Ginger Lime", 50],
    ["Blue / Red / Purple Lime", 60],
    ["Iced Coffee Latte (Americano/Berry/Orange)", 90],
    ["Koffee Affairs (Scotch/Belgium/Mocha/Irish)", 70],
    ["Hot Cocoa / Hot Badam", 50],
    ["Falooda (Cream)", 70],
    ["Falooda (Kesar)", 80],
    ["Falooda (Kulfi)", 90],
    ["Falooda (Bombay/Blk Currant/Fruit)", 100],
    ["Falooda (Royal)", 120],
    ["Parfait in a Can (Brownie/Strawberry/Pistachio)", 100],
    ["Slushy (Kala Khata/Blue Lagoon/Cola)", 50],
    ["Floats (Coke/Mango/Rose Milk/Badam)", 60],
    ["Soda Pops in a Can", 80],
    ["Bubbly Boba in a Can", 100],
    ["Cloudy in a Can", 120],
    ["Superman's Whey (Cloudy Can)", 150],
    ["Coco-Nutt Coolers", 70],
  ]),
];

export function searchGazeboMenu(query: string, shopFilter?: string): GazeboMenuItem[] {
  const q = query.trim().toLowerCase();
  return GAZEBO_MENU_ITEMS.filter((item) => {
    if (shopFilter && shopFilter !== "all" && item.shopId !== shopFilter) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      item.shopName.toLowerCase().includes(q)
    );
  });
}

export function findBestGazeboMatch(query: string): GazeboMenuItem | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const exact = GAZEBO_MENU_ITEMS.find((i) => i.name.toLowerCase() === q);
  if (exact) return exact;

  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  let bestItem: GazeboMenuItem | null = null;
  let bestScore = 0;

  for (const item of GAZEBO_MENU_ITEMS) {
    const nameLower = item.name.toLowerCase();
    const secLower = item.section.toLowerCase();
    let score = 0;
    if (nameLower.includes(q)) score += 10;
    if (secLower.includes(q)) score += 4;
    for (const w of words) {
      if (nameLower.includes(w)) score += 3;
      else if (secLower.includes(w)) score += 1;
    }
    // Prefer cheaper standard entry when scores tie (e.g., Regular Shawarma ₹90 vs Spl ₹160)
    if (score > bestScore || (score === bestScore && score > 0 && bestItem && item.price < bestItem.price)) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestScore > 0 ? bestItem : null;
}
