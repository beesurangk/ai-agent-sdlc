import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/storefront/site-header";
import { UiFlow } from "@/components/overview/ui-flow";
import { routeNodes, siteMapTotals } from "@/lib/site-map";

export const metadata: Metadata = {
  title: "UI Flow — Farmart",
  description:
    "Every route in the storefront and how they link to one another.",
};

const stats = [
  { label: "Route files", value: siteMapTotals.routeFiles },
  { label: "Pages prerendered", value: siteMapTotals.prerenderedPages },
  { label: "Working links", value: siteMapTotals.workingLinks },
  { label: "Dead links", value: siteMapTotals.deadLinks },
  { label: "Unreachable routes", value: siteMapTotals.orphanRoutes },
];

export default function OverviewPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-6">
          <nav aria-label="Breadcrumb" className="text-[11px] text-muted">
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span className="px-1.5" aria-hidden>
              ›
            </span>
            <span className="text-ink">UI Flow</span>
          </nav>

          <h1 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            UI Flow
          </h1>
          <p className="mt-2 max-w-2xl text-[11px] leading-relaxed text-muted">
            Every route this project builds, and every link between them. Read
            from the source rather than generated, so the map also records the
            links that render but go nowhere.
          </p>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-3">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-ink tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5">
            <UiFlow currentPath="/overview" />
          </div>

          <section className="mt-8">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Routes
            </h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {routeNodes
                .filter((route) => route.kind !== "placeholder")
                .map((route) => (
                  <li
                    key={route.id}
                    className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3"
                  >
                    <code className="w-40 shrink-0 text-[12px] font-bold text-ink">
                      {route.path}
                    </code>
                    <span className="text-[11px] font-semibold text-ink">
                      {route.label}
                    </span>
                    <span className="text-[10px] text-muted">
                      {route.pages} {route.pages === 1 ? "page" : "pages"} ·{" "}
                      <code>{route.file}</code>
                    </span>
                    {route.orphan ? (
                      <span className="rounded-sm border border-line px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted">
                        No inbound link
                      </span>
                    ) : null}
                  </li>
                ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
