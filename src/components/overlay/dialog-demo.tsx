"use client";

import { useState } from "react";
import {
  Dialog,
  DialogPrimaryAction,
  DialogSecondaryAction,
} from "@/components/overlay/dialog";

type Variant = "default" | "danger" | "form";

export function DialogDemo() {
  const [open, setOpen] = useState<Variant | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setOpen("default")}
          className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
        >
          Added to cart
        </button>
        <button
          type="button"
          onClick={() => setOpen("danger")}
          className="rounded-md border border-line px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-sale hover:text-sale"
        >
          Danger
        </button>
        <button
          type="button"
          onClick={() => setOpen("form")}
          className="rounded-md border border-line px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
        >
          Form (lg)
        </button>
      </div>

      <Dialog
        open={open === "default"}
        onClose={close}
        size="md"
        title="Added to your cart"
        description="Soy Milk Original Unsweetened 300ml x 2x Pieces was added. You have 3 items in your cart totalling $2,690.50."
        footer={
          <>
            <DialogSecondaryAction onClick={close}>
              Keep Shopping
            </DialogSecondaryAction>
            <DialogPrimaryAction onClick={close}>
              View Cart
            </DialogPrimaryAction>
          </>
        }
      />

      <Dialog
        open={open === "danger"}
        onClose={close}
        size="sm"
        tone="danger"
        title="Remove this item?"
        description="British Beef Steak 100% Halal Cut Fresh will be removed from your cart. This cannot be undone."
        footer={
          <>
            <DialogSecondaryAction onClick={close}>Cancel</DialogSecondaryAction>
            <DialogPrimaryAction tone="danger" onClick={close}>
              Remove
            </DialogPrimaryAction>
          </>
        }
      />

      <Dialog
        open={open === "form"}
        onClose={close}
        size="lg"
        title="Get 15% off your first order"
        description="Sign up and we will send the voucher straight to your inbox."
        footer={
          <>
            <DialogSecondaryAction onClick={close}>
              Not Now
            </DialogSecondaryAction>
            <DialogPrimaryAction onClick={close}>
              Register Now
            </DialogPrimaryAction>
          </>
        }
      >
        <div className="space-y-2">
          <label className="sr-only" htmlFor="dialog-demo-email">
            Email
          </label>
          <input
            id="dialog-demo-email"
            type="email"
            placeholder="yourdomain@gmail.com"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
          />
          <label className="sr-only" htmlFor="dialog-demo-password">
            Password
          </label>
          <input
            id="dialog-demo-password"
            type="password"
            placeholder="Password"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
          />
        </div>
      </Dialog>
    </>
  );
}
