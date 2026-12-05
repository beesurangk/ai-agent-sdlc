"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Swagger UI, mounted on `/api/openapi.json`.
 *
 * The assets come from a pinned CDN build rather than a dependency: the app
 * bundles CSS through `@tailwindcss/turbopack` and Storybook through
 * `@tailwindcss/vite`, and pulling `swagger-ui-react`'s own stylesheet through
 * both would mean wiring the same exception twice. This is the smallest client
 * leaf that can do the job — the rest of `/docs` stays on the server.
 *
 * It must render something sensible with no network: Storybook's vitest run
 * loads every story in a headless browser, and a CDN failure is a `failed`
 * state here, never a thrown error.
 */

const VERSION = "5.36.0";
const CSS = `https://unpkg.com/swagger-ui-dist@${VERSION}/swagger-ui.css`;
const JS = `https://unpkg.com/swagger-ui-dist@${VERSION}/swagger-ui-bundle.js`;

type Status = "loading" | "ready" | "failed";

type SwaggerUiGlobal = {
  SwaggerUIBundle?: (options: Record<string, unknown>) => void;
};

/**
 * One in-flight promise per URL, module-level on purpose.
 *
 * React runs effects twice in development. Keying off a DOM lookup instead
 * would let the second run find the first run's `<script>` before it has
 * executed and resolve against a tag that has not registered anything yet —
 * which read as "Swagger UI could not load" on a page where both assets had
 * arrived with a 200.
 */
const assets = new Map<string, Promise<void>>();

function loadOnce(
  tag: "link" | "script",
  url: string,
  attrs: Record<string, string>,
): Promise<void> {
  const cached = assets.get(url);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    el.setAttribute("data-swagger-asset", url);
    el.addEventListener("load", () => resolve());
    el.addEventListener("error", () => {
      assets.delete(url);
      reject(new Error(`Failed to load ${url}`));
    });
    document.head.append(el);
  });

  assets.set(url, promise);
  return promise;
}

export function SwaggerExplorer({ specUrl = "/api/openapi.json" }: { specUrl?: string }) {
  const mount = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        await Promise.all([
          loadOnce("link", CSS, { rel: "stylesheet", href: CSS }),
          loadOnce("script", JS, { src: JS, crossorigin: "anonymous" }),
        ]);
        const bundle = (window as unknown as SwaggerUiGlobal).SwaggerUIBundle;
        if (cancelled || !mount.current) return;
        if (!bundle) throw new Error("SwaggerUIBundle did not register");
        bundle({
          url: specUrl,
          domNode: mount.current,
          deepLinking: true,
          docExpansion: "list",
          defaultModelsExpandDepth: 1,
          defaultModelRendering: "model",
          tryItOutEnabled: false,
          syntaxHighlight: { theme: "idea" },
        });
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, [specUrl]);

  return (
    <div>
      {status !== "ready" ? (
        <div
          role="status"
          className="rounded-lg border border-line bg-surface px-4 py-5 text-center"
        >
          <p className="text-[12px] font-semibold text-ink">
            {status === "loading"
              ? "Loading Swagger UI…"
              : "Swagger UI could not load"}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[11px] leading-relaxed text-muted">
            {status === "loading" ? (
              <>
                Assets come from unpkg (swagger-ui-dist {VERSION}), so this
                needs a network.
              </>
            ) : (
              <>
                The renderer is a pinned CDN build and this page has no network.
                The contract itself is unaffected — the operation table above is
                the same document, and{" "}
                <a href={specUrl} className="font-semibold text-ink underline">
                  {specUrl}
                </a>{" "}
                serves the raw spec for Postman, codegen or{" "}
                <code>npx @redocly/cli preview-docs</code>.
              </>
            )}
          </p>
        </div>
      ) : null}
      {/* Swagger UI ships its own type ramp and focus styles; it is sandboxed
          here by class, not restyled. */}
      <div ref={mount} className="swagger-ui-host" />
    </div>
  );
}
