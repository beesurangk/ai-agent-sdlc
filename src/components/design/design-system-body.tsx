import type { ReactNode } from "react";
import Link from "next/link";
import {
  breakpoints,
  colorClass,
  colorGroups,
  colors,
  elevation,
  elevationClass,
  keyCharacteristics,
  knownGaps,
  layout,
  meta,
  rounded,
  roundedClass,
  spacing,
  spacingClass,
  typeClass,
  typography,
} from "@/lib/design-tokens";
import { categories, topSavers } from "@/lib/data";
import { DialogDemo } from "@/components/overlay/dialog-demo";
import { ArrowButtons, ProductCard, SectionHeader, Stars } from "@/components/ui";
import { SiteFooter } from "@/components/storefront/site-footer";

const nav = [
  ["overview", "Overview"],
  ["colors", "Colors"],
  ["typography", "Typography"],
  ["shape", "Shape & Spacing"],
  ["layout", "Layout"],
  ["elevation", "Elevation"],
  ["components", "Components"],
  ["responsive", "Responsive"],
  ["gaps", "Known Gaps"],
] as const;

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line pt-10">
      <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
      {intro ? (
        <p className="mt-2 max-w-md text-[12px] leading-relaxed text-muted">
          {intro}
        </p>
      ) : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Token({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-xs bg-surface px-1 py-0.5 font-mono text-[10px] text-ink">
      {children}
    </code>
  );
}

function Specimen({
  name,
  spec,
  children,
}: {
  name: string;
  spec: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-line">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <Token>{name}</Token>
        <p className="text-right text-[10px] leading-tight text-muted">
          {spec}
        </p>
      </div>
      <div className="flex min-h-28 items-center justify-center gap-4 bg-white p-6">
        {children}
      </div>
    </div>
  );
}

/**
 * The whole `/design` page.
 *
 * Lifted out of the route for the same reason as `StorefrontBands` and
 * `ProductDetailBody`: `/overview` renders the real page inside a scaled
 * frame rather than a drawing of it.
 */
export function DesignSystemBody() {
  return (
    <div className="flex-1 bg-white">
      {/* Masthead */}
      <header className="border-b border-line bg-brand-soft">
        <div className="mx-auto max-w-[1240px] px-4 py-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
            Design System · version {meta.version}
          </p>
          <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-ink">
            {meta.name}
          </h1>
          <p className="mt-3 max-w-md text-[12px] leading-relaxed text-muted">
            {meta.description}
          </p>
          <p className="mt-4 text-[11px] text-muted">
            Generated from <Token>DESIGN.md</Token> · tokens live in{" "}
            <Token>src/lib/design-tokens.ts</Token> ·{" "}
            <Link
              href="/"
              className="font-semibold text-ink underline underline-offset-4 hover:text-brand"
            >
              View the storefront →
            </Link>
          </p>
        </div>
      </header>

      {/* Sticky section nav */}
      <nav
        aria-label="Sections"
        className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur"
      >
        <ul className="no-scrollbar mx-auto flex max-w-[1240px] gap-5 overflow-x-auto px-4 py-3">
          {nav.map(([id, label]) => (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                className="text-[11px] font-medium text-muted hover:text-ink"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="mx-auto max-w-[1240px] space-y-12 px-4 py-10">
        {/* Overview */}
        <section id="overview" className="scroll-mt-20">
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            Overview
          </h2>
          <p className="mt-2 max-w-md text-[12px] leading-relaxed text-muted">
            Farmart sells staples to people who already know what they came for,
            so the interface is a catalogue, not a showcase. Amber means
            &ldquo;act&rdquo;. Red means &ldquo;save&rdquo;. Everything that is
            merely information is grey at 10–12px.
          </p>
          <h3 className="mt-6 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
            Key Characteristics
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {keyCharacteristics.map((item) => (
              <li
                key={item}
                className="flex gap-2 rounded-md bg-surface px-3 py-2.5 text-[11px] leading-relaxed text-muted"
              >
                <span className="text-brand" aria-hidden>
                  ◆
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Colors */}
        <Section
          id="colors"
          title="Colors"
          intro="Names describe function, not shade. Only two surface levels exist; anything that must separate from the canvas moves to surface or takes a hairline border — it does not take a shadow."
        >
          <div className="space-y-8">
            {colorGroups.map((group) => (
              <div key={group}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                  {group}
                </h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {colors
                    .filter((c) => c.group === group)
                    .map((color) => (
                      <li
                        key={color.key}
                        className="overflow-hidden rounded-lg border border-line"
                      >
                        <div
                          className={`h-16 w-full border-b border-line ${colorClass[color.key]}`}
                        />
                        <div className="p-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <Token>{`{colors.${color.key}}`}</Token>
                            <span className="font-mono text-[10px] uppercase text-muted">
                              {color.value}
                            </span>
                          </div>
                          <p className="mt-1.5">
                            <Token>{colorClass[color.key]}</Token>
                          </p>
                          <p className="mt-2 text-[11px] leading-relaxed text-muted">
                            {color.note}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Typography */}
        <Section
          id="typography"
          title="Typography"
          intro="Geist, with system-ui behind it. The scale is deliberately compressed: display-lg at 26px is the largest type on the page, and body-md at 12px is two steps away. Weight, not size, marks hierarchy inside a card."
        >
          <ul className="divide-y divide-line rounded-lg border border-line">
            {typography.map((t) => (
              <li
                key={t.key}
                className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <p
                  className={`min-w-0 truncate text-ink ${typeClass[t.key]}`}
                >
                  Fresh groceries, delivered daily
                </p>
                <div className="sm:text-right">
                  <Token>{`{typography.${t.key}}`}</Token>
                  <p className="mt-1.5 font-mono text-[10px] text-muted">
                    {t.fontSize}px · {t.fontWeight} · {t.lineHeight} ·{" "}
                    {t.letterSpacing}
                  </p>
                  <p className="mt-1">
                    <Token>{typeClass[t.key]}</Token>
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted">{t.usage}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-surface p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Principles
              </h3>
              <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
                <li>
                  Brand name 11px semibold ink sits above the product name at
                  12px regular muted.
                </li>
                <li>Product names clamp to two lines so rows end level.</li>
                <li>
                  Negative tracking on headings only; only eyebrow opens up.
                </li>
              </ul>
            </div>
            <div className="rounded-lg bg-surface p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Note on Font Substitutes
              </h3>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                The reference uses a geometric commercial grotesk. Geist is the
                substitute — same near-neutral skeleton, ships with the
                framework, no third-party request. Swapping in the real face
                touches only the <Token>fontFamily</Token> key of every entry.
              </p>
            </div>
          </div>
        </Section>

        {/* Shape & Spacing */}
        <Section
          id="shape"
          title="Shape &amp; Spacing"
          intro="Corner radii stay small — 8px is the largest non-pill value, used for cards, tiles and thumbnails."
        >
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Rounded
              </h3>
              <ul className="mt-3 flex flex-wrap gap-3">
                {rounded.map((r) => (
                  <li key={r.key} className="w-[88px] text-center">
                    <div
                      className={`h-16 w-full border border-line bg-surface ${roundedClass[r.key]}`}
                    />
                    <p className="mt-2">
                      <Token>{r.key}</Token>
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted">
                      {r.key === "full" ? "9999px" : `${r.value}px`}
                    </p>
                    <p className="mt-1">
                      <Token>{roundedClass[r.key]}</Token>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Spacing
              </h3>
              <ul className="mt-3 space-y-2">
                {spacing.map((s) => (
                  <li key={s.key} className="flex items-center gap-3">
                    <span className="w-14 shrink-0">
                      <Token>{s.key}</Token>
                    </span>
                    <span
                      className={`h-3 rounded-xs bg-brand ${spacingClass[s.key]}`}
                    />
                    <span className="font-mono text-[10px] text-muted">
                      {s.value}px
                    </span>
                    <Token>{spacingClass[s.key]}</Token>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* Layout */}
        <Section
          id="layout"
          title="Layout"
          intro="The page is a single column of full-bleed bands. Each band centres a 1240px content box with 16px side padding and 24px of vertical padding."
        >
          <div className="grid gap-4 sm:grid-cols-3">
            {layout.map((l) => (
              <div key={l.key} className="rounded-lg border border-line p-4">
                <Token>{`{layout.${l.key}}`}</Token>
                <p className="mt-2 font-mono text-sm font-bold text-ink">
                  {l.value}
                </p>
                <p className="mt-1 text-[11px] text-muted">{l.usage}</p>
              </div>
            ))}
          </div>

          <ul className="mt-4 grid gap-2 text-[11px] text-muted sm:grid-cols-2">
            <li className="rounded-md bg-surface px-3 py-2">
              Categories — 8 / 4 / 2 columns
            </li>
            <li className="rounded-md bg-surface px-3 py-2">
              Featured brands — 4 / 2 / 1 columns
            </li>
            <li className="rounded-md bg-surface px-3 py-2">
              Top Saver — 3fr / 1fr split, panel drops below under lg
            </li>
            <li className="rounded-md bg-surface px-3 py-2">
              Product grids — 6 / 3 / 2 columns
            </li>
          </ul>
        </Section>

        {/* Elevation */}
        <Section
          id="elevation"
          title="Elevation"
          intro="There is effectively one shadow tier, and it is a hover state. Hovering a product card raises it and adds a hairline border at the same time; the border is what actually reads at this card size."
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {elevation.map((e) => (
              <li key={e.key}>
                <div
                  className={`flex h-24 items-center justify-center rounded-lg border border-line bg-white ${elevationClass[e.key]}`}
                >
                  <Token>{elevationClass[e.key]}</Token>
                </div>
                <p className="mt-2 font-mono text-[10px] text-muted">
                  {e.value}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  {e.usage}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Components */}
        <Section
          id="components"
          title="Components"
          intro="Every entry below is the real component the storefront renders, not a redraw. Each is described by token reference only."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Specimen
              name="button-primary"
              spec="{colors.primary} · {typography.button} · {rounded.md} · {spacing.sm} {spacing.lg}"
            >
              <button
                type="button"
                className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
              >
                Add To Cart
              </button>
              <button
                type="button"
                className="rounded-md bg-brand-dark px-5 py-2 text-[11px] font-semibold text-ink"
              >
                Hover
              </button>
            </Specimen>

            <Specimen
              name="button-ghost"
              spec="{colors.canvas} on colour · {elevation.raised} · {rounded.md}"
            >
              <div className="flex w-full items-center justify-center gap-4 rounded-md bg-brand py-6">
                <button
                  type="button"
                  className="rounded-md bg-white px-5 py-2 text-[11px] font-semibold text-ink shadow-sm transition-colors hover:bg-ink hover:text-white"
                >
                  Shop Now
                </button>
              </div>
            </Specimen>

            <Specimen
              name="button-quiet"
              spec="{colors.canvas} · {colors.hairline} border · hover → {colors.ink}"
            >
              <button
                type="button"
                className="rounded-md border border-line bg-white px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <p className="max-w-[14rem] text-[11px] leading-relaxed text-muted">
                The cancel slot in a dialog footer — the only secondary button
                in the system. It never gains a fill.
              </p>
            </Specimen>

            <Specimen
              name="product-card"
              spec="{colors.canvas} · {rounded.lg} · {spacing.md} · hover: {elevation.card-hover}"
            >
              <div className="w-44">
                <ProductCard product={topSavers[1]} />
              </div>
            </Specimen>

            <Specimen
              name="product-card-featured"
              spec="border + {elevation.card-hover} always on · one per section, always first"
            >
              <div className="w-44">
                <ProductCard product={topSavers[0]} featured />
              </div>
            </Specimen>

            <Specimen
              name="category-tile"
              spec="{colors.surface} · {rounded.lg} · active: {colors.primary} border on {colors.canvas}"
            >
              {categories.slice(0, 2).map((category, i) => (
                <a
                  key={category.name}
                  href="#"
                  className={`flex w-28 flex-col items-center gap-3 rounded-lg border px-2 py-5 text-center ${
                    i === 1
                      ? "border-brand bg-white"
                      : "border-transparent bg-surface"
                  }`}
                >
                  <span className="text-3xl" aria-hidden>
                    {category.emoji}
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-ink">
                    {category.name}
                  </span>
                </a>
              ))}
            </Specimen>

            <Specimen
              name="thumb"
              spec="{colors.surface} · {rounded.lg} · aspect-ratio 1 / 1"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-surface text-4xl">
                🥛
              </div>
              <p className="max-w-[12rem] text-[11px] leading-relaxed text-muted">
                Square regardless of packshot shape — this is what keeps a
                six-up row aligned.
              </p>
            </Specimen>

            <Specimen
              name="badge-sale / badge-count"
              spec="{colors.sale} + {rounded.sm} · {colors.primary} + {rounded.full}"
            >
              <span className="rounded-sm bg-sale px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                -33%
              </span>
              <span className="relative text-lg text-muted" aria-hidden>
                🛍️
                <span className="absolute -right-1.5 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
                  3
                </span>
              </span>
            </Specimen>

            <Specimen
              name="input-field"
              spec="{colors.hairline} border · focus: {colors.primary} · {rounded.md}"
            >
              <div className="w-full max-w-xs space-y-2">
                <input
                  type="email"
                  placeholder="yourdomain@gmail.com"
                  aria-label="Email sample"
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
                />
                <input
                  type="text"
                  defaultValue="Focused state"
                  aria-label="Focused sample"
                  className="w-full rounded-md border border-brand bg-white px-3 py-2 text-[11px] outline-none"
                />
              </div>
            </Specimen>

            <Specimen
              name="tab"
              spec="{colors.muted} → {colors.ink} with a 2px {colors.primary} underline"
            >
              {["All", "Raw Meats", "Pet Foods"].map((tab, i) => (
                <span
                  key={tab}
                  className={`border-b-2 pb-1 text-[11px] font-medium ${
                    i === 0
                      ? "border-brand text-ink"
                      : "border-transparent text-muted"
                  }`}
                >
                  {tab}
                </span>
              ))}
            </Specimen>

            <Specimen
              name="progress-bar"
              spec="4px · track {colors.hairline} · fill {colors.primary} at sold / stock"
            >
              <div className="w-full max-w-xs">
                <div className="h-1 w-full overflow-hidden rounded-full bg-line">
                  <div className="h-full w-[72%] rounded-full bg-brand" />
                </div>
                <p className="mt-1.5 text-[10px] text-muted">Sold: 36</p>
              </div>
            </Specimen>

            <Specimen
              name="promo-panel"
              spec="{colors.primary-soft} · {rounded.lg} · {spacing.xl}"
            >
              <div className="w-full max-w-xs rounded-lg bg-brand-soft p-6 text-center">
                <h3 className="text-xl font-bold text-sale">15% OFF</h3>
                <p className="mt-1 text-[11px] text-muted">
                  For new member sign up at the first time
                </p>
              </div>
            </Specimen>

            <div className="lg:col-span-2">
              <Specimen
                name="dialog / dialog-overlay"
                spec="{colors.canvas} · {rounded.lg} · {spacing.xl} · {elevation.dialog} over {colors.scrim}"
              >
                <div className="w-full space-y-4">
                  <DialogDemo />
                  <ul className="mx-auto max-w-xl space-y-1 text-[11px] leading-relaxed text-muted">
                    <li>
                      <strong className="text-ink">Sizes</strong> — sm for
                      confirmations, md default, lg for forms.
                    </li>
                    <li>
                      <strong className="text-ink">Tone</strong> — danger swaps
                      the icon wash and title to {"{colors.sale}"}, and the
                      primary action fills with it.
                    </li>
                    <li>
                      <strong className="text-ink">Actions</strong> — bottom
                      right, above a {"{colors.hairline}"} rule. Primary last,
                      never more than two.
                    </li>
                    <li>
                      <strong className="text-ink">Behaviour</strong> — Escape
                      and scrim click close it, focus is trapped and returned to
                      the trigger, body scroll locks while open.
                    </li>
                  </ul>
                </div>
              </Specimen>
            </div>

            <Specimen
              name="section-header + arrows"
              spec="title · muted link · optional control · arrows pushed right"
            >
              <div className="w-full">
                <SectionHeader title="Top Saver Today" />
              </div>
            </Specimen>

            <Specimen
              name="stars"
              spec="{colors.primary} filled · {colors.hairline} empty · 11px"
            >
              <div className="flex items-center gap-1.5">
                <Stars value={5} />
                <span className="text-[10px] text-muted">(124)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Stars value={3} />
                <span className="text-[10px] text-muted">(12)</span>
              </div>
            </Specimen>

            <Specimen
              name="arrow-buttons"
              spec="{rounded.full} · idle {colors.hairline} border · next filled {colors.primary}"
            >
              <ArrowButtons />
            </Specimen>

            <Specimen
              name="site-footer"
              spec="{colors.surface} · 4 columns at lg · statements, not links"
            >
              <div className="-mx-4 -mb-4">
                <SiteFooter />
              </div>
            </Specimen>
          </div>
        </Section>

        {/* Responsive */}
        <Section
          id="responsive"
          title="Responsive Behavior"
          intro="Horizontal rails collapse by scrolling, not by wrapping. Grids collapse by column count, never by hiding cards."
        >
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-surface">
                  {["Name", "Width", "Key Changes"].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {breakpoints.map((bp) => (
                  <tr key={bp.name} className="border-t border-line">
                    <td className="px-4 py-3 text-[11px] font-semibold text-ink">
                      {bp.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted">
                      {bp.width}
                    </td>
                    <td className="px-4 py-3 text-[11px] leading-relaxed text-muted">
                      {bp.changes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-sale/30 bg-sale/5 p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-sale">
                Touch Targets
              </h3>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Header icon buttons and the quantity stepper are 28px — under
                the 44px minimum. They carry aria-labels but still need padding
                before shipping.
              </p>
            </div>
            <div className="rounded-lg bg-surface p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">
                Collapsing Strategy
              </h3>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Only two things disappear outright on small screens — the
                support phone number and Recently Viewed — because both are
                duplicated elsewhere.
              </p>
            </div>
          </div>
        </Section>

        {/* Known Gaps */}
        <Section
          id="gaps"
          title="Known Gaps"
          intro="What this system does not yet cover."
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {knownGaps.map((gap) => (
              <li
                key={gap}
                className="flex gap-2 rounded-md border border-line px-3 py-2.5 text-[11px] leading-relaxed text-muted"
              >
                <span className="text-sale" aria-hidden>
                  ✕
                </span>
                {gap}
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  );
}
