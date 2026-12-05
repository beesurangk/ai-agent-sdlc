"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Rendered bottom-right. The last button should be the primary action. */
  footer?: ReactNode;
  /** `sm` = confirmation, `md` = default, `lg` = forms. */
  size?: "sm" | "md" | "lg";
  /** Tints the icon and title for a destructive confirmation. */
  tone?: "default" | "danger";
};

const sizes = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  tone = "default",
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      );
      if (focusable.length === 0) return;

      // Every Tab is handled here, and the next element is taken from the
      // panel's own list rather than left to the browser.
      //
      // Intercepting only at the two ends was enough in Chromium, where the
      // engine's tab order matches `FOCUSABLE`. It is not enough in Safari,
      // which does not put a `<button>` in the tab order unless the reader
      // has turned on full keyboard access: from the close button, one Tab
      // skipped the whole footer and landed on a product link behind the
      // scrim. `e2e/storefront.spec.ts` caught it, and the trap is now the
      // component's own rather than the engine's.
      event.preventDefault();

      const active = document.activeElement as HTMLElement | null;
      const index = active ? focusable.indexOf(active) : -1;

      if (index === -1) {
        (event.shiftKey ? focusable[focusable.length - 1] : focusable[0])
          .focus();
        return;
      }

      const step = event.shiftKey ? -1 : 1;
      const next = (index + step + focusable.length) % focusable.length;
      focusable[next].focus();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    const firstFocusable =
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    firstFocusable?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      restoreFocusRef.current?.focus();
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* dialog-overlay — {colors.scrim} */}
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-scrim"
      />

      {/* dialog — {colors.canvas} · {rounded.lg} · {elevation.dialog} */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`relative z-10 w-full ${sizes[size]} rounded-lg bg-white p-6 shadow-dialog`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-sm text-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          ✕
        </button>

        <div className="flex gap-4">
          <span
            aria-hidden
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${
              tone === "danger" ? "bg-sale/10" : "bg-brand-soft"
            }`}
          >
            {tone === "danger" ? "⚠️" : "🛒"}
          </span>

          <div className="min-w-0 flex-1 pr-6">
            <h2
              id={titleId}
              className={`text-xl font-bold leading-snug tracking-tight ${
                tone === "danger" ? "text-sale" : "text-ink"
              }`}
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="mt-2 text-[12px] leading-relaxed text-muted"
              >
                {description}
              </p>
            ) : null}
            {children ? <div className="mt-4">{children}</div> : null}
          </div>
        </div>

        {footer ? (
          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** button-primary, reused inside dialog footers. */
export function DialogPrimaryAction({
  children,
  onClick,
  tone = "default",
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-5 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        tone === "danger"
          ? "bg-sale text-white hover:bg-sale/90"
          : "bg-brand text-ink hover:bg-brand-dark"
      }`}
    >
      {children}
    </button>
  );
}

/** button-quiet — the cancel slot. Hairline border, no fill. */
export function DialogSecondaryAction({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md border border-line bg-white px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {children}
    </button>
  );
}
