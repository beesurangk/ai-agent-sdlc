import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { ProductCardActions } from "@/components/product-card-actions";

export function Stars({ value = 5 }: { value?: number }) {
  return (
    <span className="text-[11px] leading-none tracking-tight text-brand">
      {"★★★★★".slice(0, value)}
      <span className="text-line">{"★★★★★".slice(value)}</span>
    </span>
  );
}

export function ArrowButtons() {
  return (
    <div className="flex items-center gap-1.5">
      {["‹", "›"].map((glyph, i) => (
        <button
          key={glyph}
          type="button"
          aria-label={i === 0 ? "Previous" : "Next"}
          className={`flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm transition-colors ${
            i === 1
              ? "bg-brand border-brand text-white hover:bg-brand-dark"
              : "text-muted hover:border-brand hover:text-brand"
          }`}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}

export function SectionHeader({
  title,
  linkLabel = "All Offers",
  children,
}: {
  title: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
      <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {title}
      </h2>
      <a
        href="#"
        className="text-xs font-medium text-muted underline-offset-4 hover:text-brand hover:underline"
      >
        {linkLabel} ›
      </a>
      {children}
      <div className="ml-auto hidden sm:block">
        <ArrowButtons />
      </div>
    </div>
  );
}

export function Thumb({
  emoji,
  className = "",
}: {
  emoji: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-surface ${className}`}
    >
      <span className="text-4xl select-none" aria-hidden>
        {emoji}
      </span>
    </div>
  );
}

export function ProductCard({
  product,
  featured = false,
}: {
  product: Product;
  featured?: boolean;
}) {
  const soldPercent = Math.min(
    100,
    Math.round((product.sold / product.stock) * 100),
  );

  return (
    <article
      className={`group relative flex h-full flex-col rounded-lg border bg-white p-3 transition-shadow ${
        featured
          ? "border-line shadow-card-hover"
          : "border-transparent hover:border-line hover:shadow-card-hover"
      }`}
    >
      {product.discount ? (
        <span className="absolute left-3 top-3 z-10 rounded-sm bg-sale px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
          -{product.discount}%
        </span>
      ) : null}
      <button
        type="button"
        aria-label="Add to wishlist"
        className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs text-muted opacity-0 shadow-sm transition-opacity hover:text-sale group-hover:opacity-100"
      >
        ♡
      </button>

      <Link href={`/product/${product.id}`} aria-label={product.name}>
        <Thumb emoji={product.emoji} className="mb-3 aspect-square w-full" />
      </Link>

      <p className="text-[11px] font-semibold text-ink">{product.brand}</p>
      <h3 className="mt-1 line-clamp-2 text-[12px] leading-snug text-muted hover:text-brand">
        <Link href={`/product/${product.id}`}>{product.name}</Link>
      </h3>

      <div className="mt-1.5 flex items-center gap-1.5">
        <Stars value={product.rating} />
        <span className="text-[10px] text-muted">({product.reviews})</span>
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-sm font-bold text-sale">
          ${product.price.toFixed(2)}
        </span>
        {product.oldPrice ? (
          <span className="text-[11px] text-muted line-through">
            ${product.oldPrice.toFixed(2)}
          </span>
        ) : null}
      </div>

      <div className="mt-2.5">
        <div className="h-1 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full w-(--sold) rounded-full bg-brand"
            style={{ "--sold": `${soldPercent}%` } as CSSProperties}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-muted">Sold: {product.sold}</p>
      </div>

      {featured ? <ProductCardActions product={product} /> : null}
    </article>
  );
}
