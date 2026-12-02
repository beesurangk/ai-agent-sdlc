import { SectionHeader } from "@/components/ui";

export type CategoryTile = {
  slug: string;
  name: string;
  emoji: string;
  /** The highlighted tile. A column in the database now, not the index `1`. */
  featured?: boolean;
};

export function BrowseByCategory({
  categories,
}: {
  categories: CategoryTile[];
}) {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-6">
      <SectionHeader title="Browse by Category" linkLabel="All Categories" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {categories.map((category) => (
          <li key={category.slug}>
            <a
              href={`/search?category=${category.slug}`}
              className={`flex h-full flex-col items-center gap-3 rounded-lg border bg-surface px-2 py-5 text-center transition-colors hover:border-brand hover:bg-white ${
                category.featured ? "border-brand bg-white" : "border-transparent"
              }`}
            >
              <span className="text-3xl" aria-hidden>
                {category.emoji}
              </span>
              <span className="text-[11px] font-semibold leading-tight text-ink">
                {category.name}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
