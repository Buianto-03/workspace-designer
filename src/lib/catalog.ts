export type Category = "desk" | "chair" | "screens" | "gear" | "room";

export interface Product {
  id: string;
  name: string;
  category: Category;
  /** Rental price in USD per week */
  price: number;
  blurb: string;
  specs: string[];
  /** Max quantity for accessories (default 1) */
  max?: number;
  badge?: string;
  /** SVG viewBox used for the thumbnail, around the art's bottom-centre anchor */
  thumb: [number, number, number, number];
}

export interface DeskProduct extends Product {
  category: "desk";
  /** desk top width in cm */
  cm: number;
  /** half width of the desk top in scene units (cm × PX_PER_CM / 2) */
  half: number;
  adjustable: boolean;
}

export const DESKS: DeskProduct[] = [
  {
    id: "bamboo",
    name: "Bamboo Writing Desk",
    category: "desk",
    price: 6,
    blurb: "Light, local and island-made. Perfect for a laptop-first nomad.",
    specs: ["120 × 60 cm", "Fixed height 74 cm", "Sustainable bamboo"],
    cm: 120,
    half: 180,
    adjustable: false,
    thumb: [-200, -235, 400, 245],
  },
  {
    id: "mechanical",
    name: "Mechanical Adjustable Desk",
    category: "desk",
    price: 9,
    blurb: "Crank it up, crank it down. Sit-stand without the cables.",
    specs: ["140 × 70 cm", "70–120 cm height", "Hand crank"],
    cm: 140,
    half: 210,
    adjustable: true,
    badge: "Sit / stand",
    thumb: [-230, -235, 460, 245],
  },
  {
    id: "dualmotor",
    name: "Dual-Motor Standing Desk",
    category: "desk",
    price: 14,
    blurb: "Whisper-quiet motors, solid oak top, room for a three-screen battle station.",
    specs: ["160 × 70 cm", "70–120 cm, memory presets", "Up to 120 kg"],
    cm: 160,
    half: 240,
    adjustable: true,
    badge: "Most popular",
    thumb: [-265, -235, 530, 245],
  },
];

export const CHAIRS: Product[] = [
  {
    id: "rattan",
    name: "Rattan Bali Chair",
    category: "chair",
    price: 3,
    blurb: "Hand-woven rattan. Looks great on your Instagram, fine for short sprints.",
    specs: ["Handmade in Bali", "Natural rattan", "Cushion included"],
    thumb: [-125, -265, 250, 275],
  },
  {
    id: "mesh",
    name: "Ergonomic Mesh Chair",
    category: "chair",
    price: 8,
    blurb: "Breathable mesh back (you'll thank it at 32 °C), lumbar support, 4D armrests.",
    specs: ["Breathable mesh", "Adjustable lumbar", "4D armrests"],
    badge: "Best for long days",
    thumb: [-125, -372, 250, 382],
  },
  {
    id: "executive",
    name: "Executive Comfort Chair",
    category: "chair",
    price: 11,
    blurb: "Tall back, deep padding, big-founder energy.",
    specs: ["High back + headrest", "Padded vegan leather", "Tilt lock"],
    thumb: [-125, -385, 250, 395],
  },
  {
    id: "ball",
    name: "Balance Ball",
    category: "chair",
    price: 2,
    blurb: "Active sitting for the core-strength crowd. Bounce responsibly.",
    specs: ["65 cm", "Anti-burst", "Pump included"],
    thumb: [-110, -205, 220, 215],
  },
];

export const ACCESSORIES: Product[] = [
  // Screens
  {
    id: "mon24",
    name: '24" Full HD Monitor',
    category: "screens",
    price: 5,
    blurb: "The reliable second screen. Slack on the left, code on the right.",
    specs: ["1920 × 1080", "IPS, 75 Hz", "HDMI + USB-C cable"],
    max: 3,
    thumb: [-90, -142, 180, 150],
  },
  {
    id: "mon27",
    name: '27" 4K Monitor',
    category: "screens",
    price: 8,
    blurb: "Crisp text for long coding sessions and photo editing.",
    specs: ["3840 × 2160", "USB-C 65 W charging", "Height adjustable"],
    max: 3,
    badge: "-25%",
    thumb: [-100, -154, 200, 162],
  },
  {
    id: "mon34",
    name: '34" Curved Ultrawide',
    category: "screens",
    price: 12,
    blurb: "One screen to rule them all. Timelines, trading, or three VS Code panes.",
    specs: ["3440 × 1440", "180 Hz curved", "Built-in KVM"],
    max: 2,
    thumb: [-130, -154, 260, 162],
  },
  // Desk gear
  {
    id: "laptopstand",
    name: "Ergonomic Laptop Stand",
    category: "gear",
    price: 2,
    blurb: "Raises your laptop to eye level. Your own laptop goes on top.",
    specs: ["Aluminium", "6 height levels", "Foldable"],
    thumb: [-60, -128, 120, 136],
  },
  {
    id: "keyboard",
    name: "Wireless Keyboard & Mouse",
    category: "gear",
    price: 4,
    blurb: "Full-size keys and a precise mouse. Multi-device switching.",
    specs: ["Bluetooth + USB", "Backlit keys", "Rechargeable"],
    badge: "-20%",
    thumb: [-75, -25, 175, 35],
  },
  {
    id: "lamp",
    name: "Smart LED Desk Lamp",
    category: "gear",
    price: 3,
    blurb: "Warm for the evening, cool for deep focus. Lights up your night shifts.",
    specs: ["Dimmable", "3000–6500 K", "USB-C"],
    thumb: [-105, -140, 140, 148],
  },
  {
    id: "webcam",
    name: "4K Webcam",
    category: "gear",
    price: 3,
    blurb: "Look sharp on every stand-up, even with a sunset behind you.",
    specs: ["4K 30 fps", "Auto light correction", "Privacy shutter"],
    thumb: [-25, -25, 50, 30],
  },
  {
    id: "headphones",
    name: "Noise-Cancelling Headphones",
    category: "gear",
    price: 4,
    blurb: "Mutes scooters, roosters and the café next door.",
    specs: ["ANC", "30 h battery", "Stand included"],
    thumb: [-40, -85, 80, 92],
  },
  {
    id: "fan",
    name: "Desk Fan",
    category: "gear",
    price: 2,
    blurb: "It's Bali. You need this. Trust us.",
    specs: ["Quiet, 3 speeds", "USB powered", "Oscillating"],
    badge: "Bali essential",
    thumb: [-40, -108, 80, 114],
  },
  {
    id: "deskplant",
    name: "Desk Succulent",
    category: "gear",
    price: 1,
    blurb: "A tiny green friend who doesn't mind your deadlines.",
    specs: ["Low maintenance", "Terracotta pot"],
    thumb: [-35, -70, 70, 80],
  },
  // Room
  {
    id: "monstera",
    name: "Monstera Floor Plant",
    category: "room",
    price: 2,
    blurb: "Big leaves, big jungle vibes. Watering is on us.",
    specs: ["~120 cm tall", "Weekly care visit"],
    thumb: [-170, -350, 340, 360],
  },
  {
    id: "rug",
    name: "Woven Area Rug",
    category: "room",
    price: 3,
    blurb: "Soft under your feet, easy on the tiles.",
    specs: ["200 × 140 cm", "Handwoven cotton"],
    thumb: [-305, -50, 610, 100],
  },
  {
    id: "beanbag",
    name: "Bean Bag Lounger",
    category: "room",
    price: 5,
    blurb: "For reading, thinking or a well-deserved 20-minute nap.",
    specs: ["70 × 45 cm", "Washable cover"],
    thumb: [-120, -145, 240, 155],
  },
  {
    id: "whiteboard",
    name: "Magnetic Whiteboard",
    category: "room",
    price: 4,
    blurb: "Sketch architecture, plan sprints, or write your surf schedule.",
    specs: ["90 × 60 cm", "Markers + magnets included"],
    thumb: [-85, -125, 170, 135],
  },
  {
    id: "lights",
    name: "Fairy Lights",
    category: "room",
    price: 1,
    blurb: "Warm glow for late-night shipping sessions.",
    specs: ["5 m", "Warm white", "Timer"],
    thumb: [20, 10, 960, 110],
  },
  {
    id: "surfboard",
    name: "Surfboard (5'8\" Fish)",
    category: "room",
    price: 10,
    blurb: "Ship the feature, then catch the sunset session. Work-life balance, Bali style.",
    specs: ["173 × 53 cm", "Leash + wax included"],
    badge: "Fun",
    thumb: [-75, -412, 190, 422],
  },
];

export const ALL_PRODUCTS: Product[] = [...DESKS, ...CHAIRS, ...ACCESSORIES];
export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  ALL_PRODUCTS.map((p) => [p.id, p]),
);
export const DESK_BY_ID: Record<string, DeskProduct> = Object.fromEntries(DESKS.map((d) => [d.id, d]));

export const MAX_SCREENS = 3;

/** One scale for everything standing at desk depth: 3 scene units per real centimetre. */
export const PX_PER_CM = 3;

/**
 * Width (cm) an item takes up along the desk top. Keyboard, mouse and webcam sit in front of / on top of
 * the screens and need no extra width. Real-world sizes: 24" = 54 cm, 27" = 61 cm, 34" ultrawide = 81 cm.
 */
export const FOOTPRINT_CM: Record<string, number> = {
  mon24: 54,
  mon27: 61,
  mon34: 81,
  laptopstand: 32,
  lamp: 40,
  headphones: 20,
  fan: 20,
  deskplant: 15,
};
export const DESK_EDGE_CM = 3;
export const DESK_GAP_CM = 2;

/** How many cm of desk top the accessories need vs. how many the desk offers. */
export function deskSpace(deskId: string, acc: Record<string, number>) {
  const desk = DESK_BY_ID[deskId];
  let used = 0;
  let n = 0;
  for (const [id, q] of Object.entries(acc)) {
    const w = FOOTPRINT_CM[id];
    if (!w) continue;
    used += w * q;
    n += q;
  }
  used += Math.max(0, n - 1) * DESK_GAP_CM;
  const available = (desk?.cm ?? 0) - 2 * DESK_EDGE_CM;
  return { used, available, fits: used <= available };
}

/** Drop accessories (small ones first, screens last) until everything fits on the desk. */
export function trimToDesk(deskId: string, acc: Record<string, number>): Record<string, number> {
  const out = { ...acc };
  const order = ["deskplant", "fan", "headphones", "lamp", "laptopstand", "mon34", "mon27", "mon24"];
  for (const id of order) {
    while (!deskSpace(deskId, out).fits && (out[id] ?? 0) > 0) {
      out[id] -= 1;
      if (out[id] === 0) delete out[id];
    }
  }
  return out;
}
export const SCREEN_IDS = ["mon24", "mon27", "mon34"];

export const DURATIONS = [
  { weeks: 1, label: "1 week", discount: 0 },
  { weeks: 2, label: "2 weeks", discount: 0 },
  { weeks: 4, label: "1 month", discount: 0.1 },
  { weeks: 12, label: "3 months", discount: 0.2 },
  { weeks: 26, label: "6 months", discount: 0.3 },
] as const;

export const AREAS = ["Canggu", "Ubud", "Seminyak", "Uluwatu", "Sanur", "Denpasar", "Other (Bali)"];

export interface Config {
  desk: string;
  chair: string;
  acc: Record<string, number>;
}

export interface Preset {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  config: Config;
}

export const PRESETS: Preset[] = [
  {
    id: "essentials",
    name: "The Essentials",
    emoji: "🌴",
    tagline: "Laptop nomad, done right",
    config: { desk: "bamboo", chair: "mesh", acc: { laptopstand: 1, keyboard: 1, fan: 1, deskplant: 1 } },
  },
  {
    id: "founder",
    name: "The Founder",
    emoji: "🚀",
    tagline: "Calls all day, ships all night",
    config: {
      desk: "mechanical",
      chair: "executive",
      acc: { mon24: 1, laptopstand: 1, keyboard: 1, webcam: 1, lamp: 1, whiteboard: 1, monstera: 1 },
    },
  },
  {
    id: "trader",
    name: "The Battle Station",
    emoji: "📈",
    tagline: "Two 4K screens, zero distractions",
    config: {
      desk: "dualmotor",
      chair: "mesh",
      acc: { mon27: 2, keyboard: 1, webcam: 1, headphones: 1, rug: 1, lights: 1 },
    },
  },
  {
    id: "surfer",
    name: "Surf & Ship",
    emoji: "🏄",
    tagline: "Code at dawn, surf at sunset",
    config: {
      desk: "bamboo",
      chair: "rattan",
      acc: { mon24: 1, laptopstand: 1, deskplant: 1, surfboard: 1, beanbag: 1, lights: 1, rug: 1, monstera: 1 },
    },
  },
];

export const DEFAULT_CONFIG: Config = PRESETS[0].config;

export function weeklyTotal(c: Config): number {
  let t = (PRODUCT_BY_ID[c.desk]?.price ?? 0) + (PRODUCT_BY_ID[c.chair]?.price ?? 0);
  for (const [id, q] of Object.entries(c.acc)) t += (PRODUCT_BY_ID[id]?.price ?? 0) * q;
  return t;
}

export function screenCount(acc: Record<string, number>): number {
  return SCREEN_IDS.reduce((n, id) => n + (acc[id] ?? 0), 0);
}

export function itemCount(c: Config): number {
  return 2 + Object.values(c.acc).reduce((a, b) => a + b, 0);
}

export const money = (n: number) =>
  "$" + (Number.isInteger(n) ? n.toString() : n.toFixed(2));

// Compact, URL-safe share encoding: desk.chair.id:q,id:q
export function encodeConfig(c: Config): string {
  const acc = Object.entries(c.acc)
    .filter(([, q]) => q > 0)
    .map(([id, q]) => (q > 1 ? `${id}:${q}` : id))
    .join(",");
  return `${c.desk}.${c.chair}.${acc}`;
}

export function decodeConfig(s: string): Config | null {
  const [desk, chair, accStr = ""] = s.split(".");
  if (!DESK_BY_ID[desk] || !CHAIRS.some((ch) => ch.id === chair)) return null;
  const acc: Record<string, number> = {};
  for (const part of accStr.split(",").filter(Boolean)) {
    const [id, q] = part.split(":");
    const p = PRODUCT_BY_ID[id];
    if (!p || (p.category !== "screens" && p.category !== "gear" && p.category !== "room")) continue;
    acc[id] = Math.max(1, Math.min(p.max ?? 1, Number(q ?? 1) || 1));
  }
  // respect screen limit
  let screens = 0;
  for (const id of SCREEN_IDS) {
    if (!acc[id]) continue;
    const allowed = Math.max(0, Math.min(acc[id], MAX_SCREENS - screens));
    if (allowed === 0) delete acc[id];
    else acc[id] = allowed;
    screens += allowed;
  }
  return { desk, chair, acc: trimToDesk(desk, acc) };
}
