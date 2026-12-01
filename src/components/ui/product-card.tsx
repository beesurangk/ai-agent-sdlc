import type { CSSProperties } from "react";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { ProductCardActions } from "@/components/ui/product-card-actions";
import { Stars } from "@/components/ui/stars";
import { Thumb } from "@/components/ui/thumb";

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
