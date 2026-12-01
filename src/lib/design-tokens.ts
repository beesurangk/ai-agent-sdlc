/**
 * Mirror of the YAML front matter in DESIGN.md (version: alpha).
 * Single source for the /design gallery — update both together.
 */

export const meta = {
  version: "alpha",
  name: "Farmart",
  description:
    "A bright, everyday grocery storefront. Farmart reads like a well-lit market aisle: warm amber signage over a near-white canvas, dense rows of small product cards, and red price tags that do the shouting so nothing else has to.",
};

export type ColorToken = {
  key: string;
  value: string;
  group: "Brand & Accent" | "Surface" | "Hairlines" | "Text" | "Semantic";
  note: string;
};

export const colors: ColorToken[] = [
  {
    key: "primary",
    value: "#F8B133",
    group: "Brand & Accent",
    note: "Category bar, primary buttons, active tab underline, progress fill, count badges.",
  },
  {
    key: "primary-dark",
    value: "#E09B1C",
    group: "Brand & Accent",
    note: "Hover state for anything filled with primary. Never a resting fill.",
  },
  {
    key: "primary-soft",
    value: "#FDF3DD",
    group: "Brand & Accent",
    note: "Newsletter panel, logo mark, dropdown row hover.",
  },
  {
    key: "canvas",
    value: "#FFFFFF",
    group: "Surface",
    note: "Page background, header, cards.",
  },
  {
    key: "surface",
    value: "#F6F6F6",
    group: "Surface",
    note: "Product thumbs, category tiles, the band behind the tabbed sections.",
  },
  {
    key: "scrim",
    value: "rgb(31 32 36 / 0.55)",
    group: "Surface",
    note: "The dialog overlay. Ink at 55% — the only translucent value in the system.",
  },
  {
    key: "hairline",
    value: "#E8E9EC",
    group: "Hairlines",
    note: "Every border: header rules, inputs, card hover borders, progress track.",
  },
  {
    key: "ink",
    value: "#1F2024",
    group: "Text",
    note: "Headings, brand names, button labels on amber. Near-black, not black.",
  },
  {
    key: "muted",
    value: "#7A7D85",
    group: "Text",
    note: "Default body colour: product names, captions, metadata, placeholders.",
  },
  {
    key: "sale",
    value: "#E4452C",
    group: "Semantic",
    note: "Discount badges, current price, countdown pill. The only semantic colour.",
  },
  {
    key: "on-primary",
    value: "#1F2024",
    group: "Semantic",
    note: "Text drawn on a primary fill.",
  },
  {
    key: "on-sale",
    value: "#FFFFFF",
    group: "Semantic",
    note: "Text drawn on a sale fill.",
  },
];

export const colorGroups = [
  "Brand & Accent",
  "Surface",
  "Hairlines",
  "Text",
  "Semantic",
] as const;

export type TypeToken = {
  key: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: string;
  usage: string;
  uppercase?: boolean;
};

export const typography: TypeToken[] = [
  {
    key: "display-lg",
    fontSize: 26,
    fontWeight: 700,
    lineHeight: 1.35,
    letterSpacing: "-0.01em",
    usage: "Hero headline only",
  },
  {
    key: "heading-md",
    fontSize: 24,
    fontWeight: 700,
    lineHeight: 1.25,
    letterSpacing: "-0.015em",
    usage: "Section titles",
  },
  {
    key: "heading-sm",
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.3,
    letterSpacing: "-0.015em",
    usage: "Hero promo panel, newsletter headline",
  },
  {
    key: "price",
    fontSize: 14,
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "0",
    usage: "Current price, cart total, support number",
  },
  {
    key: "body-md",
    fontSize: 12,
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: "0",
    usage: "Product names, dropdown rows, search input",
  },
  {
    key: "body-sm",
    fontSize: 11,
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: "0",
    usage: "Nav links, tabs, form fields, brand titles",
  },
  {
    key: "button",
    fontSize: 11,
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: "0",
    usage: "All button and nav labels",
  },
  {
    key: "caption",
    fontSize: 10,
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: "0",
    usage: "Review counts, Sold: n, old prices, badges",
  },
  {
    key: "eyebrow",
    fontSize: 10,
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: "0.15em",
    usage: "Brand labels, the Grocery line under the logo",
    uppercase: true,
  },
];

export const rounded = [
  { key: "none", value: 0 },
  { key: "xs", value: 2 },
  { key: "sm", value: 4 },
  { key: "md", value: 6 },
  { key: "lg", value: 8 },
  { key: "full", value: 9999 },
];

export const spacing = [
  { key: "xs", value: 4 },
  { key: "sm", value: 8 },
  { key: "md", value: 12 },
  { key: "base", value: 16 },
  { key: "lg", value: 20 },
  { key: "xl", value: 24 },
  { key: "section", value: 48 },
];

export const elevation = [
  {
    key: "flat",
    value: "none",
    usage: "Resting state of every card, tile and band.",
  },
  {
    key: "raised",
    value: "0 1px 2px rgba(0,0,0,0.05)",
    usage: "Buttons sitting on photography or colour.",
  },
  {
    key: "card-hover",
    value: "0 8px 24px rgba(0,0,0,0.08)",
    usage: "Product card on hover; resting state of the featured card.",
  },
  {
    key: "menu",
    value: "0 10px 15px rgba(0,0,0,0.1)",
    usage: "The Shop By Category dropdown.",
  },
  {
    key: "dialog",
    value: "0 20px 40px rgba(0,0,0,0.16)",
    usage: "The dialog panel — the only element that floats over a scrim.",
  },
];

export const layout = [
  { key: "container", value: "1240px", usage: "Max content width" },
  { key: "gutter", value: "{spacing.base}", usage: "Side padding of each band" },
  { key: "grid-gap", value: "{spacing.md}", usage: "Gap between cards" },
];

export const breakpoints = [
  {
    name: "Base",
    width: "< 640px",
    changes:
      "Everything stacks. Search drops to its own full-width row; cart total hides. Product grids 2-up. Section arrows hide.",
  },
  {
    name: "sm",
    width: "≥ 640px",
    changes:
      "Categories 4-up, brands 2-up, product grids 3-up. Section arrows appear. Cart total returns.",
  },
  {
    name: "lg",
    width: "≥ 1024px",
    changes:
      "Hero splits 1.75/1, categories 8-up, brands 4-up, product grids 6-up, newsletter panel moves beside the Top Saver row.",
  },
  {
    name: "Max",
    width: "1240px",
    changes: "Container stops growing; gutters absorb the rest.",
  },
];

export const knownGaps = [
  "No dark mode — only the light palette is defined.",
  "No real imagery; every product, brand and hero image is an emoji placeholder.",
  "Focus-visible is specified on dialog only; the rest of the system falls back to the browser default.",
  "Touch targets under 44px on header icons and the quantity stepper.",
  "No motion tokens — dialog opens and closes with no transition, and no reduced-motion rule exists.",
  "Carousel arrows are decorative; the rails do not scroll programmatically.",
  "Semantic colours incomplete — no success, warning, info or disabled colour.",
  "No footer, empty, loading or error states.",
];

export const keyCharacteristics = [
  "One warm accent, used only for interactive affordances and the brand bar.",
  "Red reserved exclusively for price and discount; never decoration.",
  "Flat surfaces by default — depth appears only on hover, and only on cards.",
  "Dense small type (10–12px dominates) so six products fit per row at 1240px.",
  "Square product thumbnails on surface, so uneven packshots share a baseline.",
  "Section headers follow one fixed recipe: title, muted link, control, arrows right.",
];

/**
 * Tailwind utilities for each token, so the gallery renders with real classes
 * instead of inline styles — and so a designer can copy the class to use.
 * Keep in step with the @theme block in src/app/globals.css.
 */

export const colorClass: Record<string, string> = {
  primary: "bg-brand",
  "primary-dark": "bg-brand-dark",
  "primary-soft": "bg-brand-soft",
  canvas: "bg-white",
  surface: "bg-surface",
  scrim: "bg-scrim",
  hairline: "bg-line",
  ink: "bg-ink",
  muted: "bg-muted",
  sale: "bg-sale",
  "on-primary": "bg-ink",
  "on-sale": "bg-white",
};

export const typeClass: Record<string, string> = {
  "display-lg": "text-[26px] font-bold leading-[1.35] tracking-[-0.01em]",
  "heading-md": "text-2xl font-bold leading-[1.25] tracking-[-0.015em]",
  "heading-sm": "text-xl font-bold leading-[1.3] tracking-[-0.015em]",
  price: "text-sm font-bold leading-[1.2]",
  "body-md": "text-[12px] font-normal leading-[1.45]",
  "body-sm": "text-[11px] font-normal leading-[1.45]",
  button: "text-[11px] font-semibold leading-none",
  caption: "text-[10px] font-normal leading-[1.4]",
  eyebrow: "text-[10px] font-semibold uppercase leading-[1.2] tracking-[0.15em]",
};

export const roundedClass: Record<string, string> = {
  none: "rounded-none",
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

/** Width of the swatch bar in the spacing scale — one step per token. */
export const spacingClass: Record<string, string> = {
  xs: "w-1",
  sm: "w-2",
  md: "w-3",
  base: "w-4",
  lg: "w-5",
  xl: "w-6",
  section: "w-12",
};

export const elevationClass: Record<string, string> = {
  flat: "shadow-none",
  raised: "shadow-raised",
  "card-hover": "shadow-card-hover",
  menu: "shadow-menu",
  dialog: "shadow-dialog",
};
