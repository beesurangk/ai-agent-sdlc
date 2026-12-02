export function Hero() {
  return (
    <section className="mx-auto grid max-w-[1240px] gap-4 px-4 py-6 lg:grid-cols-[1.75fr_1fr]">
      {/* Main slide */}
      <div className="relative flex min-h-[220px] items-center overflow-hidden rounded-lg bg-[#dbe3e7] px-7 py-8 sm:min-h-[260px]">
        <div className="relative z-10 max-w-[58%]">
          <h1 className="text-xl font-bold leading-snug text-ink sm:text-[26px]">
            Active Summer With
            <br />
            Juice Milk 300ml
          </h1>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            New arrivals with natural fruits, pure milk, sweetest for summer.
          </p>
          <button
            type="button"
            className="mt-5 rounded-md bg-white px-5 py-2 text-[11px] font-semibold text-ink shadow-sm transition-colors hover:bg-brand"
          >
            Shop Now
          </button>
        </div>
        <span
          className="pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 text-[120px] leading-none opacity-90 sm:text-[160px]"
          aria-hidden
        >
          🧃
        </span>
        <div className="absolute bottom-4 right-5 z-10 flex gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
          <span className="h-1.5 w-4 rounded-full bg-brand" />
        </div>
      </div>

      {/* Side promo */}
      <div className="relative flex min-h-[200px] items-center overflow-hidden rounded-lg bg-brand px-7 py-8">
        <div className="relative z-10">
          <h2 className="text-xl font-bold leading-snug text-ink">
            20% SALE OFF
          </h2>
          <p className="mt-1.5 text-[11px] text-ink/75">
            Synthetic seeds
            <br />
            Net 2.0 OZ
          </p>
          <button
            type="button"
            className="mt-5 rounded-md bg-white px-5 py-2 text-[11px] font-semibold text-ink shadow-sm transition-colors hover:bg-ink hover:text-white"
          >
            Shop Now
          </button>
        </div>
        <span
          className="pointer-events-none absolute -bottom-4 -right-2 text-[120px] leading-none opacity-90"
          aria-hidden
        >
          🥡
        </span>
      </div>
    </section>
  );
}
