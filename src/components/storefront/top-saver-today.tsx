import type { Product } from "@/lib/data";
import { ProductCard, SectionHeader } from "@/components/ui";

function CountdownPill() {
  return (
    <span className="flex items-center gap-1.5 rounded-sm bg-sale px-2 py-1 text-[10px] font-semibold text-white">
      <span aria-hidden>⏱</span> Expires in
      {["08", "45", "32"].map((unit) => (
        <span
          key={unit}
          className="rounded-[3px] bg-white/25 px-1 py-0.5 tabular-nums"
        >
          {unit}
        </span>
      ))}
    </span>
  );
}

function NewsletterCard() {
  return (
    <aside className="flex h-full flex-col justify-center rounded-lg bg-brand-soft p-6 text-center">
      <h3 className="text-xl font-bold text-sale">15% OFF</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        For new member sign up at the first time
      </p>
      <form className="mt-4 space-y-2">
        <label className="sr-only" htmlFor="signup-email">
          Email
        </label>
        <input
          id="signup-email"
          type="email"
          placeholder="yourdomain@gmail.com"
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
        />
        <label className="sr-only" htmlFor="signup-password">
          Password
        </label>
        <input
          id="signup-password"
          type="password"
          placeholder="Password"
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
        />
        <label className="sr-only" htmlFor="signup-confirm">
          Confirm password
        </label>
        <input
          id="signup-confirm"
          type="password"
          placeholder="Re-enter password"
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
        />
        <button
          type="submit"
          className="w-full rounded-md bg-brand py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
        >
          Register Now
        </button>
      </form>
    </aside>
  );
}

export function TopSaverToday({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-6">
      <SectionHeader title="Top Saver Today">
        <CountdownPill />
      </SectionHeader>

      <div className="grid gap-4 lg:grid-cols-[3fr_1fr]">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {products.map((product, i) => (
            <li key={product.id}>
              <ProductCard product={product} featured={i === 0} />
            </li>
          ))}
        </ul>
        <NewsletterCard />
      </div>
    </section>
  );
}
