"use client";

import { useState } from "react";

export function ProductGallery({
  main,
  thumbs,
  discount,
  name,
}: {
  main: string;
  thumbs: string[];
  discount?: number;
  name: string;
}) {
  const views = [main, ...thumbs];
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      {/* thumb — {colors.surface} · {rounded.lg} · aspect-ratio 1 / 1 */}
      <div className="relative flex aspect-square w-full items-center justify-center rounded-lg bg-surface">
        {discount ? (
          <span className="absolute left-4 top-4 rounded-sm bg-sale px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
            -{discount}%
          </span>
        ) : null}
        <span className="text-[120px] leading-none select-none" aria-hidden>
          {views[active]}
        </span>
        <span className="sr-only">{name}</span>
      </div>

      <ul className="grid grid-cols-5 gap-3">
        {views.map((view, i) => (
          <li key={`${view}-${i}`}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View ${i + 1} of ${views.length}`}
              aria-current={i === active}
              className={`flex aspect-square w-full items-center justify-center rounded-lg border bg-surface text-2xl transition-colors ${
                i === active
                  ? "border-brand bg-white"
                  : "border-transparent hover:border-line"
              }`}
            >
              <span aria-hidden>{view}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
