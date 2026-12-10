# Workspace Designer: rent your dream desk setup in Bali

An interactive tool for monis.rent customers. A freelancer who just landed in Bali can **build their office visually**: pick a desk and a chair, add screens and gear, watch the room change as they go, and rent the whole setup in a couple of clicks.

**Live:** https://workspace-designer-zeta-six.vercel.app/

## What you can do

- **Pick a desk** (3 options). The two adjustable desks get a **Sit / Stand** toggle. The desk rises with a spring animation and everything on it rides along. The dual-motor desk's control panel shows the real height (74 → 118 cm).
- **Pick a chair** (4 options, including a balance ball).
- **Add accessories**: screens (laid out beside your laptop, lamp and plants so nothing overlaps), laptop stand, keyboard and mouse, lamp, webcam (it snaps onto your middle monitor), headphones, a spinning desk fan, plants, and room items: rug, bean bag, whiteboard, fairy lights, surfboard 🏄. Several of the same item work too: up to 3 monitors, 2 lamps, 2 fans and 3 desk plants, placed side by side.
- **True to scale**: everything at desk depth is drawn at 3 units per real centimetre (desk 74 / 118 cm high, 24" monitor 54 cm wide, 44 cm keyboard…). A **desk space meter** shows how many cm are left. You can still put more on a desk than would fit in real life, but the app warns you: the extra gear hangs off the desk edges in the preview, and the meter, the stage and checkout show how many cm you're over. So what you rent is what you saw.
- **Live preview**: every item is hand-drawn SVG and drops into the room as you add it. **Click anything in the room** to jump to it in the catalogue.
- **Day / Sunset / Night**: the view of Bali outside the window changes. At night the monitors glow, the lamp throws light, and the fairy lights turn on.
- **Start from a vibe**: 4 presets (Essentials, Founder, Battle Station, Surf & Ship), plus **🎲 Surprise me**.
- **Checkout**: an itemised summary with a preview, rental duration with long-stay discounts, delivery area, start date and contact details, then a confirmation screen 🎉. It's a demo, so no order is sent.
- **Share**: your setup is encoded in the URL (`?s=…`), so you can send it to a co-founder. Your current design is also saved in `localStorage`.
- Responsive (sticky bottom bar on mobile), every control works from the keyboard, respects `prefers-reduced-motion`.

## Approach

I designed it the way the user thinks: *"what will my desk look like?"*, not *"which SKU do I need?"*. So the preview is the hero of the page, and the catalogue serves it. Prices are **per week in USD**, the same as monis.rent, and the running total is always visible, so there are no surprises at checkout. The small touches (a desk fan labelled "Bali essential", the surfboard, the sunset outside the window) are there to make it feel fun and local rather than like a spreadsheet of furniture.

## Tech choices

- **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4**, deployed on **Vercel**.
- **Hand-made SVG art** (`src/components/art.tsx`) instead of product photos. All items share one coordinate system and one style, so they compose into a coherent scene. The same components render both the room and the catalogue thumbnails. There are no image assets, the scene stays crisp at any size, and it's easy to animate.
- **Motion** (`motion/react`) for spring animations: items dropping in, desk height, chair sliding aside when you stand, tab pill, price ticker, confetti.
- **Zustand** (with `persist`) for state: one small store, selectors with `useShallow`.
- **Data-driven catalogue** (`src/lib/catalog.ts`). Adding a product is one object plus one drawing. The layout logic (`layoutDesk` in `src/lib/layout.ts`) places things by desk width, so every desk works with every combination.

## Run locally

```bash
npm install
npm run dev
```

## What I'd improve with more time

- **Drag & drop** to arrange items freely on the desk (with snapping), and colour/material variants (e.g. a white or black frame).
- Real product photos and live stock and availability from the monis.rent API, plus location-based pricing (Bali / Lisbon / Chiang Mai).
- A real checkout backend (availability check, payment link, WhatsApp confirmation) and bundle pricing.
- A 3D / isometric view (react-three-fiber) with camera rotation.
- E2E tests (Playwright) for the configurator and checkout flow, and an Open Graph image of the shared setup, generated so links look great in chats.
