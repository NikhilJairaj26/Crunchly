/** The packet colours. Every dish owns one, and so does every cook without a photo. Shared with the mobile app. */
export const COVERS = {
  chilli: { bg: "#cf2e1c", fg: "#ffffff" },
  haldi: { bg: "#ffc531", fg: "#17130f" },
  leaf: { bg: "#1f6b3b", fg: "#ffffff" },
  ink: { bg: "#22408c", fg: "#ffffff" },
  kokum: { bg: "#7a2148", fg: "#ffffff" },
  chai: { bg: "#f5b9a3", fg: "#17130f" },
} as const;

export type Cover = (typeof COVERS)[keyof typeof COVERS];

/** A steady colour for anything: the same seed always gets the same one. */
export function coverFor(seed: string): Cover {
  // FNV-1a with a final avalanche step, so similar slugs still spread across colours.
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  const all = Object.values(COVERS);
  return all[(h >>> 0) % all.length];
}

/** What's in the name decides the colour: palak is green, lemon rice is yellow. First match wins. */
const BY_NAME: [RegExp, keyof typeof COVERS][] = [
  [/\b(?:palak|spinach|methi|mint|pudina|coriander|pesto|matcha|avocado|salad|bhindi|okra|peas|matar|avial|thoran|green)/, "leaf"],
  [/\b(?:chai|coffee|tea\b|(?:flat)?bread|roti|chapati|paratha|naan|dosa|idli|kheer|payasam|halwa|cookie|cake|toast)/, "chai"],
  [/\b(?:biryani|beet|brinjal|baingan|aubergine|berry|bean|frijoles|chocolate|mutton|beef|onion)/, "kokum"],
  [/\b(?:lemon|dal\b|daal|haldi|egg|anda|tamago|mango|corn|khichdi|cheese|cacio|banana|sambar|poha|upma|paneer|kadhi)/, "haldi"],
  [/\b(?:tomato|salsa|curry|mirchi|chill?i|rag[uù]|rasam|rajma|kimchi|chicken|masala|pasta|pizza|arrabbiata)/, "chilli"],
  [/\b(?:fish|prawn|ramen|noodle|maggi|curd|raita|milk|rice|soup)/, "ink"],
];

export function dishColour(title: string, slug: string): Cover {
  const t = title.toLowerCase();
  const hit = BY_NAME.find(([re]) => re.test(t));
  return hit ? COVERS[hit[1]] : coverFor(slug);
}
