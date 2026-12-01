"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/data";
import {
  Dialog,
  DialogPrimaryAction,
  DialogSecondaryAction,
} from "@/components/overlay/dialog";

/**
 * The footer of `product-card-featured`: quantity stepper, running total and
 * the single `button-primary`. Adding opens `dialog`.
 */
export function ProductCardActions({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const total = product.price * quantity;

  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border border-line">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-2 py-1 text-xs text-muted transition-colors hover:text-ink"
          >
            −
          </button>
          <span
            aria-live="polite"
            className="min-w-5 px-1 text-center text-xs font-medium text-ink"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-2 py-1 text-xs text-muted transition-colors hover:text-ink"
          >
            +
          </button>
        </div>
        <span className="text-[11px] text-muted">
          Total: <strong className="text-sale">${total.toFixed(2)}</strong>
        </span>
      </div>

      <button
        type="button"
        onClick={() => setAdded(true)}
        className="w-full rounded-md bg-brand py-2 text-[12px] font-semibold text-ink transition-colors hover:bg-brand-dark"
      >
        Add To Cart
      </button>

      <Dialog
        open={added}
        onClose={() => setAdded(false)}
        size="md"
        title="Added to your cart"
        description={`${quantity} × ${product.name} — $${total.toFixed(2)}.`}
        footer={
          <>
            <DialogSecondaryAction onClick={() => setAdded(false)}>
              Keep Shopping
            </DialogSecondaryAction>
            <DialogPrimaryAction onClick={() => setAdded(false)}>
              View Cart
            </DialogPrimaryAction>
          </>
        }
      >
        <Link
          href={`/product/${product.id}`}
          className="text-[11px] font-semibold text-ink underline underline-offset-4 hover:text-brand"
        >
          View product details →
        </Link>
      </Dialog>
    </div>
  );
}
