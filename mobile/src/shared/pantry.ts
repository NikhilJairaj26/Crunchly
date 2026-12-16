/**
 * The pantry: everyday ingredients with a stable key, so "2 large onions, sliced" and
 * "onion" mean the same thing. Powers the Fridge (what can I make?) and "Use the rest"
 * (what else uses the other half of that paneer?).
 *
 * Shared with the mobile app (copied by mobile/scripts/sync-shared.mjs).
 */

export type PantryCategory = "veg" | "fruit" | "dairy" | "protein" | "grain" | "pantry" | "spice";

export type PantryItem = {
  key: string;
  label: string;
  category: PantryCategory;
  /** Other ways recipes write it. Matched as whole words, case-insensitive. */
  aliases?: string[];
  /** Assumed to be in every kitchen (salt, oil…), so it never counts as "missing". */
  staple?: boolean;
  /** Comes in a pack you rarely finish in one go, so it's worth suggesting a second recipe for. */
  leftover?: boolean;
  /** A finishing touch (herbs, seeds): nice to have, never a reason a recipe is "missing" something. */
  garnish?: boolean;
};

export const PANTRY: PantryItem[] = [
  // Vegetables
  { key: "onion", label: "Onion", category: "veg", aliases: ["onions", "shallot", "shallots", "red onion"] },
  { key: "tomato", label: "Tomato", category: "veg", aliases: ["tomatoes"] },
  { key: "potato", label: "Potato", category: "veg", aliases: ["potatoes", "aloo"] },
  { key: "garlic", label: "Garlic", category: "veg", aliases: ["garlic cloves", "cloves garlic"] },
  { key: "ginger", label: "Ginger", category: "veg" },
  { key: "green-chilli", label: "Green chilli", category: "veg", aliases: ["green chillies", "green chili", "green chilies", "green chiles", "chilli", "chillies", "jalapeño", "jalapeno", "jalapenos", "serrano"] },
  { key: "spinach", label: "Spinach", category: "veg", aliases: ["palak"], leftover: true },
  { key: "carrot", label: "Carrot", category: "veg", aliases: ["carrots"] },
  { key: "capsicum", label: "Capsicum", category: "veg", aliases: ["bell pepper", "bell peppers", "capsicums"] },
  { key: "cabbage", label: "Cabbage", category: "veg", leftover: true },
  { key: "cauliflower", label: "Cauliflower", category: "veg", aliases: ["gobi"], leftover: true },
  { key: "peas", label: "Peas", category: "veg", aliases: ["green peas", "matar"] },
  { key: "beans", label: "Green beans", category: "veg", aliases: ["green beans", "french beans"] },
  { key: "brinjal", label: "Brinjal", category: "veg", aliases: ["eggplant", "aubergine", "baingan"] },
  { key: "okra", label: "Okra", category: "veg", aliases: ["bhindi", "lady finger", "ladies finger"] },
  { key: "cucumber", label: "Cucumber", category: "veg" },
  { key: "mushroom", label: "Mushrooms", category: "veg", aliases: ["mushrooms"], leftover: true },
  { key: "corn", label: "Sweet corn", category: "veg", aliases: ["sweet corn", "corn kernels"] },
  { key: "spring-onion", label: "Spring onion", category: "veg", aliases: ["spring onions", "scallion", "scallions", "green onion", "green onions"], garnish: true },
  { key: "coriander", label: "Coriander leaves", category: "veg", aliases: ["cilantro", "coriander leaves", "dhania"], leftover: true, garnish: true },
  { key: "curry-leaves", label: "Curry leaves", category: "veg", aliases: ["curry leaf"] },
  { key: "mint", label: "Mint", category: "veg", aliases: ["mint leaves", "pudina"], garnish: true },
  { key: "basil", label: "Basil", category: "veg", aliases: ["basil leaves"], garnish: true },
  { key: "mixed-veg", label: "Mixed vegetables", category: "veg", aliases: ["mixed vegetables", "frozen vegetables", "mixed veg"] },
  { key: "celery", label: "Celery", category: "veg", aliases: ["celery stick", "celery sticks"] },
  { key: "drumstick", label: "Drumstick", category: "veg", aliases: ["moringa"] },
  { key: "pumpkin", label: "Pumpkin", category: "veg", aliases: ["ash gourd", "yellow pumpkin"] },
  { key: "raw-banana", label: "Raw banana", category: "veg", aliases: ["plantain", "plantains", "raw plantain"] },
  { key: "yam", label: "Yam", category: "veg", aliases: ["elephant yam"] },

  // Fruit
  { key: "lemon", label: "Lemon", category: "fruit", aliases: ["lemons", "lime", "limes", "lemon juice", "lime juice"] },
  { key: "banana", label: "Banana", category: "fruit", aliases: ["bananas", "ripe bananas"] },
  { key: "coconut", label: "Coconut", category: "fruit", aliases: ["grated coconut", "fresh coconut", "desiccated coconut"], leftover: true },
  { key: "mango", label: "Mango", category: "fruit", aliases: ["raw mango"] },
  { key: "apple", label: "Apple", category: "fruit", aliases: ["apples"] },
  { key: "tamarind", label: "Tamarind", category: "fruit", aliases: ["imli"] },
  { key: "kudampuli", label: "Kudampuli", category: "fruit", aliases: ["gamboge", "malabar tamarind"] },

  // Dairy
  { key: "milk", label: "Milk", category: "dairy", aliases: ["whole milk"] },
  { key: "curd", label: "Curd", category: "dairy", aliases: ["yogurt", "yoghurt", "dahi"], leftover: true },
  { key: "paneer", label: "Paneer", category: "dairy", aliases: ["cottage cheese"], leftover: true },
  { key: "butter", label: "Butter", category: "dairy", aliases: ["unsalted butter", "salted butter"] },
  { key: "ghee", label: "Ghee", category: "dairy" },
  { key: "cream", label: "Cream", category: "dairy", aliases: ["fresh cream", "heavy cream", "malai"], leftover: true },
  { key: "cheese", label: "Cheese", category: "dairy", aliases: ["cheddar", "mozzarella", "processed cheese"], leftover: true },
  { key: "parmesan", label: "Parmesan", category: "dairy", aliases: ["parmigiano", "pecorino", "pecorino romano", "grana padano"], leftover: true },

  // Protein
  { key: "egg", label: "Eggs", category: "protein", aliases: ["eggs", "egg yolk", "egg yolks"] },
  { key: "chicken", label: "Chicken", category: "protein", aliases: ["chicken thighs", "chicken breast", "chicken legs"] },
  { key: "mutton", label: "Mutton", category: "protein", aliases: ["lamb", "goat"] },
  { key: "beef", label: "Beef", category: "protein", aliases: ["minced beef", "ground beef"] },
  { key: "pork", label: "Pork", category: "protein", aliases: ["pancetta", "guanciale", "bacon"] },
  { key: "fish", label: "Fish", category: "protein", aliases: ["kingfish", "seer fish", "sardines", "mackerel", "salmon", "tuna", "pomfret", "fish steaks"] },
  { key: "prawns", label: "Prawns", category: "protein", aliases: ["shrimp", "prawn"] },
  { key: "tofu", label: "Tofu", category: "protein", leftover: true },
  { key: "soya-chunks", label: "Soya chunks", category: "protein", aliases: ["soya chunks", "meal maker", "nutrela"] },
  { key: "dal", label: "Dal", category: "protein", aliases: ["toor dal", "moong dal", "masoor dal", "chana dal", "urad dal", "lentils", "red lentils", "split peas"] },
  { key: "chickpeas", label: "Chickpeas", category: "protein", aliases: ["chana", "kabuli chana", "garbanzo"] },
  { key: "rajma", label: "Kidney beans", category: "protein", aliases: ["kidney beans", "rajma"] },
  { key: "pinto-beans", label: "Pinto beans", category: "protein", aliases: ["pinto beans", "black beans", "dried beans"] },
  { key: "peanuts", label: "Peanuts", category: "protein", aliases: ["groundnuts", "peanut"] },
  { key: "cashews", label: "Cashews", category: "protein", aliases: ["cashew", "cashew nuts"] },
  { key: "walnuts", label: "Walnuts", category: "protein", aliases: ["walnut", "pecans"] },

  // Grains & bread
  { key: "rice", label: "Rice", category: "grain", aliases: ["basmati", "basmati rice", "sona masoori", "cooked rice", "leftover rice", "jasmine rice", "short-grain rice", "matta rice"] },
  { key: "atta", label: "Atta", category: "grain", aliases: ["wheat flour", "whole wheat flour", "chapati flour"] },
  { key: "maida", label: "Maida", category: "grain", aliases: ["all-purpose flour", "plain flour", "flour"] },
  { key: "rava", label: "Rava", category: "grain", aliases: ["semolina", "sooji", "suji"] },
  { key: "poha", label: "Poha", category: "grain", aliases: ["flattened rice", "beaten rice"] },
  { key: "oats", label: "Oats", category: "grain", aliases: ["rolled oats"] },
  { key: "bread", label: "Bread", category: "grain", aliases: ["bread slices", "pav", "buns"] },
  { key: "pasta", label: "Pasta", category: "grain", aliases: ["spaghetti", "penne", "tagliatelle", "rigatoni", "macaroni", "tonnarelli", "fettuccine"] },
  { key: "noodles", label: "Noodles", category: "grain", aliases: ["ramen noodles", "instant noodles", "maggi", "hakka noodles", "fresh ramen noodles"] },
  { key: "tortilla", label: "Tortillas", category: "grain", aliases: ["tortillas", "corn tortillas"] },
  { key: "vermicelli", label: "Vermicelli", category: "grain", aliases: ["semiya", "sevai"] },

  // Pantry (jars, tins, sauces)
  { key: "coconut-milk", label: "Coconut milk", category: "pantry", aliases: ["thick coconut milk", "thin coconut milk"], leftover: true },
  { key: "soy-sauce", label: "Soy sauce", category: "pantry", aliases: ["shoyu", "light soy sauce", "dark soy sauce"] },
  { key: "vinegar", label: "Vinegar", category: "pantry", aliases: ["rice vinegar", "white vinegar"] },
  { key: "tomato-paste", label: "Tomato paste", category: "pantry", aliases: ["tomato puree", "passata", "tinned tomatoes", "canned tomatoes", "crushed tomatoes"], leftover: true },
  { key: "ketchup", label: "Ketchup", category: "pantry", aliases: ["tomato ketchup", "tomato sauce"] },
  { key: "nori", label: "Nori", category: "pantry", aliases: ["seaweed", "nori sheets"], garnish: true },
  { key: "honey", label: "Honey", category: "pantry" },
  { key: "jaggery", label: "Jaggery", category: "pantry", aliases: ["gur"] },
  { key: "tea", label: "Tea leaves", category: "pantry", aliases: ["black tea", "tea leaves", "tea powder", "ctc"] },
  { key: "coffee", label: "Coffee", category: "pantry", aliases: ["coffee powder", "instant coffee"] },
  { key: "sesame-oil", label: "Sesame oil", category: "pantry", aliases: ["toasted sesame oil", "gingelly oil"] },
  { key: "coconut-oil", label: "Coconut oil", category: "pantry" },
  { key: "olive-oil", label: "Olive oil", category: "pantry", aliases: ["extra virgin olive oil"] },
  { key: "wine", label: "Wine", category: "pantry", aliases: ["red wine", "white wine", "mirin", "sake"] },
  { key: "stock", label: "Stock", category: "pantry", aliases: ["chicken stock", "vegetable stock", "broth", "dashi", "stock cube"] },
  { key: "baking-soda", label: "Baking soda", category: "pantry", aliases: ["bicarbonate of soda", "baking powder", "eno"] },
  { key: "yeast", label: "Yeast", category: "pantry", aliases: ["instant yeast", "dry yeast"] },
  { key: "chocolate", label: "Chocolate", category: "pantry", aliases: ["cocoa", "cocoa powder", "dark chocolate"] },

  // Spices
  { key: "salt", label: "Salt", category: "spice", staple: true, aliases: ["kosher salt", "sea salt", "flaky salt"] },
  { key: "water", label: "Water", category: "spice", staple: true, aliases: ["hot water", "warm water", "cold water"] },
  { key: "oil", label: "Cooking oil", category: "spice", staple: true, aliases: ["vegetable oil", "sunflower oil", "neutral oil", "cooking oil", "refined oil"] },
  { key: "sugar", label: "Sugar", category: "spice", staple: true, aliases: ["brown sugar", "caster sugar"] },
  { key: "black-pepper", label: "Black pepper", category: "spice", staple: true, aliases: ["pepper", "peppercorns", "black peppercorns", "pepper powder"] },
  { key: "turmeric", label: "Turmeric", category: "spice", staple: true, aliases: ["haldi", "turmeric powder"] },
  { key: "chilli-powder", label: "Chilli powder", category: "spice", staple: true, aliases: ["red chilli powder", "kashmiri chilli powder", "chili powder", "chilli flakes", "red chilli flakes", "cayenne", "paprika"] },
  { key: "cumin", label: "Cumin", category: "spice", staple: true, aliases: ["cumin seeds", "jeera", "cumin powder", "ground cumin"] },
  { key: "mustard-seeds", label: "Mustard seeds", category: "spice", staple: true, aliases: ["mustard seed", "rai", "kadugu"] },
  { key: "coriander-powder", label: "Coriander powder", category: "spice", staple: true, aliases: ["ground coriander", "dhania powder", "coriander seeds"] },
  { key: "garam-masala", label: "Garam masala", category: "spice", aliases: ["biryani masala", "chicken masala", "kitchen king"] },
  { key: "dried-chilli", label: "Dried red chillies", category: "spice", aliases: ["dried red chillies", "red chillies", "dry red chillies", "dried chillies", "guajillo", "ancho", "chiles de árbol", "arbol"] },
  { key: "cardamom", label: "Cardamom", category: "spice", aliases: ["green cardamom", "cardamom pods", "elaichi"] },
  { key: "cloves", label: "Cloves", category: "spice", aliases: ["clove", "laung"] },
  { key: "cinnamon", label: "Cinnamon", category: "spice", aliases: ["cinnamon stick", "dalchini"] },
  { key: "bay-leaf", label: "Bay leaf", category: "spice", aliases: ["bay leaves", "tej patta"] },
  { key: "fenugreek", label: "Fenugreek", category: "spice", aliases: ["methi", "kasuri methi", "fenugreek seeds", "dried fenugreek leaves"] },
  { key: "hing", label: "Asafoetida", category: "spice", aliases: ["asafoetida", "hing"] },
  { key: "saffron", label: "Saffron", category: "spice", aliases: ["kesar"] },
  { key: "oregano", label: "Oregano", category: "spice", aliases: ["mixed herbs", "italian seasoning", "thyme", "rosemary"] },
  { key: "sesame", label: "Sesame seeds", category: "spice", aliases: ["sesame seeds", "til", "furikake"], garnish: true },
  { key: "epazote", label: "Epazote", category: "spice" },
  { key: "vanilla", label: "Vanilla", category: "spice", aliases: ["vanilla extract", "vanilla essence"] },
];

const BY_KEY = new Map(PANTRY.map((p) => [p.key, p]));

/** Keys that never count as missing in the Fridge: staples everyone has, and garnishes. */
export const ASSUMED = new Set(PANTRY.filter((p) => p.staple || p.garnish).map((p) => p.key));

export function pantryItem(key: string): PantryItem | undefined {
  return BY_KEY.get(key);
}

/** Every spelling we know, longest first, so "green chilli" wins over "chilli". */
const MATCHERS: { phrase: string; key: string }[] = PANTRY.flatMap((p) =>
  [p.label, p.key.replace(/-/g, " "), ...(p.aliases ?? [])].map((phrase) => ({ phrase: phrase.toLowerCase(), key: p.key })),
).sort((a, b) => b.phrase.length - a.phrase.length);

function normalise(text: string) {
  return ` ${text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 -]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

/**
 * Finds the pantry key for an ingredient name, or null if it's something we don't track.
 * "2 large onions, finely sliced" → "onion"; "kashmiri chilli powder" → "chilli-powder".
 */
export function pantryKey(name: string): string | null {
  const text = normalise(name);
  for (const m of MATCHERS) {
    if (text.includes(` ${normalise(m.phrase).trim()} `)) return m.key;
  }
  return null;
}

/** Pantry items whose label or spellings start with or contain the query, best matches first. */
export function searchPantry(query: string, limit = 8): PantryItem[] {
  const q = normalise(query).trim();
  if (!q) return [];
  const scored: { item: PantryItem; score: number }[] = [];
  for (const item of PANTRY) {
    const names = [item.label, ...(item.aliases ?? [])].map((n) => n.toLowerCase());
    let score = 0;
    for (const n of names) {
      if (n === q) score = Math.max(score, 3);
      else if (n.startsWith(q)) score = Math.max(score, 2);
      else if (n.includes(q)) score = Math.max(score, 1);
    }
    if (score) scored.push({ item, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
    .slice(0, limit)
    .map((s) => s.item);
}

export const CATEGORY_LABEL: Record<PantryCategory, string> = {
  veg: "Vegetables",
  fruit: "Fruit",
  dairy: "Dairy",
  protein: "Protein",
  grain: "Grains & bread",
  pantry: "Jars & tins",
  spice: "Spices",
};
