"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";
import {
  Dialog,
  DialogPrimaryAction,
  DialogSecondaryAction,
} from "@/components/overlay/dialog";

export function ProductPurchase({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [inCart, setInCart] = useState(0);

  const total = product.price * quantity;

  return (
    <>
      {/* Quantity stepper + primary action */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border border-line">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-xs text-muted transition-colors hover:text-ink"
          >
            −
          </button>
          <span
            aria-live="polite"
            className="min-w-8 text-center text-xs font-medium text-ink"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-3 py-2 text-xs text-muted transition-colors hover:text-ink"
          >
            +
          </button>
        </div>

        <span className="text-[11px] text-muted">
          Total:{" "}
          <strong className="text-sale">${total.toFixed(2)}</strong>
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {/* button-primary */}
        <button
          type="button"
          onClick={() => {
            setInCart((n) => n + quantity);
            setAdded(true);
          }}
          className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
        >
          Add To Cart
        </button>

        {/* button-quiet */}
        <button
          type="button"
          className="rounded-md border border-line bg-white px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
        >
          ♡ Add To Wishlist
        </button>

        {inCart > 0 ? (
          <button
            type="button"
            onClick={() => setConfirmRemove(true)}
            className="rounded-md border border-line bg-white px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-sale hover:text-sale"
          >
            Remove ({inCart})
          </button>
        ) : null}
      </div>

      {/* dialog — confirmation after adding */}
      <Dialog
        open={added}
        onClose={() => setAdded(false)}
        size="md"
        title="Added to your cart"
        description={`${quantity} × ${product.name} — $${total.toFixed(2)}. You now have ${inCart} of this item in your cart.`}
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
      />

      {/* dialog-danger — destructive confirmation */}
      <Dialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        size="sm"
        tone="danger"
        title="Remove this item?"
        description={`${product.name} will be removed from your cart. This cannot be undone.`}
        footer={
          <>
            <DialogSecondaryAction onClick={() => setConfirmRemove(false)}>
              Cancel
            </DialogSecondaryAction>
            <DialogPrimaryAction
              tone="danger"
              onClick={() => {
                setInCart(0);
                setConfirmRemove(false);
              }}
            >
              Remove
            </DialogPrimaryAction>
          </>
        }
      />
    </>
  );
}
