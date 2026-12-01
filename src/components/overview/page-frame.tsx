"use client";

import type { ReactNode } from "react";

/**
 * A fixed-size window onto a page rendered at full desktop width.
 *
 * The children render at `virtualWidth` — the real layout, with the real
 * breakpoints — and the whole thing is then scaled down with a CSS transform.
 * Shrinking the container instead would trip the responsive classes and show
 * the mobile layout, which is not what a page thumbnail should be.
 *
 * The inner tree is `inert`, so nothing inside is focusable, clickable, or
 * reachable by a screen reader. That matters: these previews mount whole pages,
 * duplicating ids like `site-search` several times over on one canvas.
 */
export function PageFrame({
  children,
  width = 360,
  virtualWidth = 1280,
  virtualHeight = 1000,
}: {
  children: ReactNode;
  width?: number;
  virtualWidth?: number;
  virtualHeight?: number;
}) {
  const scale = width / virtualWidth;

  return (
    <div
      className="overflow-hidden border-b border-line bg-white"
      style={{ width, height: virtualHeight * scale }}
    >
      <div
        inert
        aria-hidden
        className="pointer-events-none select-none"
        style={{
          width: virtualWidth,
          height: virtualHeight,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </div>
  );
}
