import Link from "next/link";
import { SiteHeader } from "@/components/storefront/site-header";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SwaggerExplorer } from "@/components/docs/swagger-explorer";
import {
  listEndpoints,
  openApiDocument,
  specTotals,
  type EndpointSummary,
} from "@/lib/openapi";

/**
 * `/docs` — the API contract, rendered from `src/lib/openapi.ts`.
 *
 * Two readings of one document, on purpose. The table is server-rendered and
 * carries the two things Swagger UI has no slot for: whether an operation is
 * built, and which component needs it. The explorer below is Swagger UI itself,
 * reading `/api/openapi.json`, for the request/response detail.
 *
 * Developer tooling, like `/design` and `/overview`: no inbound link from the
 * storefront, and the page says so about itself.
 */

const totals = specTotals();
const endpoints = listEndpoints();

const stats = [
  { label: "Operations", value: totals.operations },
  { label: "Implemented", value: totals.implemented },
  { label: "Designed only", value: totals.designed },
  { label: "Schemas", value: totals.schemas },
  { label: "Tags", value: totals.tags },
];

/**
 * The operation descriptions are Markdown — Swagger UI renders them below, and
 * the spec is read by other tooling too. The table is plain React, so inline
 * code spans are converted here rather than left as literal backticks.
 */
function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) =>
        i % 2 === 1 ? (
          <code key={i}>{part}</code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <code className="inline-flex min-w-14 justify-center rounded-sm border border-line px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
      {method}
    </code>
  );
}

function EndpointRow({ path, method, operation }: EndpointSummary) {
  const built = operation["x-implemented"];
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <MethodBadge method={method} />
        <code className="text-[12px] font-bold text-ink">{path}</code>
        <span className="text-[11px] font-semibold text-ink">
          {operation.summary}
        </span>
        <span
          className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
            built ? "border-ink text-ink" : "border-line text-muted"
          }`}
        >
          {built ? "Built" : "Designed"}
        </span>
      </div>
      <p className="mt-1.5 max-w-xl text-[11px] leading-relaxed text-muted">
        <InlineCode text={operation.description} />
      </p>
      <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
        <span className="uppercase tracking-[0.12em]">Needed by</span>{" "}
        {operation["x-ui-origin"].map((origin, i) => (
          <span key={origin}>
            {i > 0 ? ", " : ""}
            <code>{origin}</code>
          </span>
        ))}
      </p>
    </li>
  );
}

export function ApiDocsBody() {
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
            <span className="text-ink">API Docs</span>
          </nav>

          <h1 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            API Docs
          </h1>
          <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-muted">
            {openApiDocument.info.title} {openApiDocument.info.version}, designed
            backwards from the pages this project renders. Every operation cites
            the component that needs it. Only {totals.implemented} of{" "}
            {totals.operations} are built — the storefront still reads{" "}
            <code>src/lib/data.ts</code> in-process — so each row says which it
            is rather than implying a backend.
          </p>
          <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-muted">
            Developer tooling. Nothing in the storefront links here; the spec is
            served as JSON from{" "}
            <a
              href="/api/openapi.json"
              className="font-semibold text-ink underline"
            >
              /api/openapi.json
            </a>{" "}
            for codegen and clients.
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

          <section className="mt-8">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Operations
            </h2>
            <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-muted">
              Grouped by tag, in document order.
            </p>
            {openApiDocument.tags.map((tag) => {
              const rows = endpoints.filter((endpoint) =>
                endpoint.operation.tags.includes(tag.name),
              );
              if (rows.length === 0) return null;
              return (
                <div key={tag.name} className="mt-6">
                  <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink">
                    {tag.name}
                  </h3>
                  <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-muted">
                    <InlineCode text={tag.description} />
                  </p>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {rows.map((row) => (
                      <EndpointRow key={`${row.method} ${row.path}`} {...row} />
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Explorer
            </h2>
            <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-muted">
              Swagger UI, reading the same document from{" "}
              <code>/api/openapi.json</code>. Try-it-out is off: one operation
              is live and the rest would answer 404, which is a worse answer
              than none.
            </p>
            <div className="mt-4 rounded-lg border border-line p-2">
              <SwaggerExplorer />
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
