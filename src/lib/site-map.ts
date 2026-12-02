/**
 * The route graph behind `/overview`.
 *
 * Hand-maintained, and deliberately so: Next.js can list the routes it builds,
 * but nothing can tell you which link on which page points where, or that an
 * affordance renders as `href="#"` and goes nowhere. Every entry below cites
 * the file and line it was read from, so the map can be re-checked against the
 * source rather than trusted.
 */

export type RouteKind = "static" | "dynamic" | "placeholder";

export type RouteNodeSpec = {
  id: string;
  /** The URL as typed, e.g. `/product/[id]`. */
  path: string;
  label: string;
  kind: RouteKind;
  /** The file that owns the route, relative to the repo root. */
  file?: string;
  /** How many pages this node stands for once prerendered. */
  pages: number;
  /** Components mounted on the page, in render order. */
  mounts: string[];
  /** One line on what the page is for. */
  blurb: string;
  /** True when nothing in the app links here — reachable only by typing the URL. */
  orphan?: boolean;
  position: { x: number; y: number };
};

export type RouteEdgeSpec = {
  id: string;
  source: string;
  target: string;
  label: string;
  /** Where the link lives, as `file:line`. */
  origins: string[];
  /** `dead` edges point at `href="#"` — they render, but navigate nowhere. */
  dead?: boolean;
  selfLoop?: boolean;
  /** Routed around the outside so it does not retrace the forward link. */
  backLink?: boolean;
};

export const routeNodes: RouteNodeSpec[] = [
  {
    id: "home",
    path: "/",
    label: "Storefront",
    kind: "static",
    file: "src/app/page.tsx",
    pages: 1,
    mounts: [
      "SiteHeader",
      "Hero",
      "BrowseByCategory",
      "FeaturedBrands",
      "TopSaverToday",
      "TabbedProducts ×2",
      "SiteFooter",
    ],
    blurb: "The landing page. Six bands, two of them the same component.",
    position: { x: 560, y: 40 },
  },
  {
    id: "product",
    path: "/product/[id]",
    label: "Product detail",
    kind: "dynamic",
    file: "src/app/product/[id]/page.tsx",
    pages: 16,
    mounts: [
      "SiteHeader",
      "ProductGallery",
      "ProductPurchase",
      "ProductInfoTabs",
      "SectionHeader",
      "ProductCard ×6",
      "SiteFooter",
    ],
    blurb:
      "One page per catalogue id, all 16 prerendered via generateStaticParams.",
    position: { x: 560, y: 560 },
  },
  {
    id: "design",
    path: "/design",
    label: "Design system",
    kind: "static",
    file: "src/app/design/page.tsx",
    pages: 1,
    mounts: ["Specimen ×16", "DialogDemo", "ProductCard", "SectionHeader"],
    blurb: "Living token reference. Renders the real components as specimens.",
    orphan: true,
    position: { x: 1140, y: 40 },
  },
  {
    id: "overview",
    path: "/overview",
    label: "UI flow",
    kind: "static",
    file: "src/app/overview/page.tsx",
    pages: 1,
    mounts: ["SiteHeader", "UiFlow"],
    blurb: "This page. The route graph you are looking at.",
    orphan: true,
    position: { x: 1140, y: 560 },
  },
  {
    id: "nowhere",
    path: 'href="#"',
    label: "No destination",
    kind: "placeholder",
    pages: 0,
    mounts: [],
    blurb:
      "Not a route. Every link below renders as a real affordance and navigates nowhere.",
    position: { x: 40, y: 300 },
  },
];

export const routeEdges: RouteEdgeSpec[] = [
  {
    id: "home-product",
    source: "home",
    target: "product",
    label: "ProductCard → /product/{id}",
    origins: [
      "src/components/ui/product-card.tsx:41",
      "src/components/ui/product-card.tsx:47",
      "src/components/ui/product-card-actions.tsx:80",
    ],
  },
  {
    id: "product-home",
    source: "product",
    target: "home",
    label: "breadcrumb → /",
    backLink: true,
    origins: [
      "src/app/product/[id]/page.tsx:62",
      "src/app/product/[id]/page.tsx:68",
    ],
  },
  {
    id: "product-product",
    source: "product",
    target: "product",
    label: "Related Products",
    origins: ["src/app/product/[id]/page.tsx:178"],
    selfLoop: true,
  },
  {
    id: "design-home",
    source: "design",
    target: "home",
    label: "back link → /",
    backLink: true,
    origins: ["src/app/design/page.tsx:118"],
  },
  {
    id: "home-nowhere",
    source: "home",
    target: "nowhere",
    label: "9 dead links",
    origins: [
      "src/components/storefront/site-header.tsx:8",
      "src/components/storefront/site-header.tsx:116",
      "src/components/storefront/site-header.tsx:131",
      "src/components/storefront/site-header.tsx:147",
      "src/components/storefront/browse-by-category.tsx:12",
      "src/components/storefront/featured-brands.tsx:11",
      "src/components/ui/section-header.tsx:19",
    ],
    dead: true,
  },
  {
    id: "product-nowhere",
    source: "product",
    target: "nowhere",
    label: "5 dead links",
    origins: [
      "src/components/storefront/site-header.tsx:8",
      "src/components/storefront/site-header.tsx:116",
      "src/components/storefront/site-header.tsx:131",
      "src/components/storefront/site-header.tsx:147",
      "src/components/ui/section-header.tsx:19",
    ],
    dead: true,
  },
];

/** Totals for the summary strip above the canvas. */
export const siteMapTotals = {
  routeFiles: routeNodes.filter((n) => n.kind !== "placeholder").length,
  prerenderedPages: routeNodes.reduce((sum, n) => sum + n.pages, 0),
  workingLinks: routeEdges.filter((e) => !e.dead).length,
  deadLinks: routeEdges
    .filter((e) => e.dead)
    .reduce((sum, e) => sum + e.origins.length, 0),
  orphanRoutes: routeNodes.filter((n) => n.orphan).length,
};
