import type { Brand } from "@/lib/data";
import { SectionHeader } from "@/components/ui";

export function FeaturedBrands({ brands }: { brands: Brand[] }) {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-6">
      <SectionHeader title="Featured Brands" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((brand) => (
          <li key={brand.title}>
            <a href="#" className="group block">
              <div
                className="flex h-36 items-center justify-center rounded-lg transition-transform group-hover:-translate-y-0.5"
                style={{ backgroundColor: brand.tone }}
              >
                <span className="text-6xl" aria-hidden>
                  {brand.emoji}
                </span>
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.15em] text-muted">
                {brand.label}
              </p>
              <p className="mt-1 text-[12px] font-semibold text-ink group-hover:text-brand">
                {brand.title}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
