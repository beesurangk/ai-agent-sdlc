import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET as getHello } from "@/app/api/hello/route";
import { GET as getOpenApi } from "@/app/api/openapi.json/route";
import { GET as getSchema } from "@/app/api/schema.mmd/route";
import { listEndpoints, openApiDocument } from "@/lib/openapi";
import { listProducts } from "@/lib/db/queries";

describe("GET /api/hello", () => {
  it("answers the documented body", async () => {
    expect(await (await getHello()).json()).toEqual({
      message: "Hello World",
    });
  });
});

describe("GET /api/openapi.json", () => {
  it("serves the module, not a copy of it", async () => {
    const body = await (await getOpenApi()).json();
    expect(body).toEqual(JSON.parse(JSON.stringify(openApiDocument)));
    expect(body.openapi).toBe("3.1.0");
  });

  it("resolves every $ref it contains", () => {
    const refs: string[] = [];
    const walk = (node: unknown) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (node && typeof node === "object") {
        for (const [key, value] of Object.entries(node)) {
          if (key === "$ref" && typeof value === "string") refs.push(value);
          else walk(value);
        }
      }
    };
    walk(openApiDocument);

    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      const resolved = ref
        .replace(/^#\//, "")
        .split("/")
        .reduce<unknown>(
          (node, part) =>
            node && typeof node === "object"
              ? (node as Record<string, unknown>)[part]
              : undefined,
          openApiDocument,
        );
      expect(resolved, `${ref} does not resolve`).toBeDefined();
    }
  });

  it("gives every operation a unique operationId and a known tag", () => {
    const endpoints = listEndpoints();
    const ids = endpoints.map((e) => e.operation.operationId);
    expect(new Set(ids).size).toBe(ids.length);

    const tags = new Set(openApiDocument.tags.map((tag) => tag.name));
    for (const { operation } of endpoints) {
      expect(operation.tags.every((tag) => tags.has(tag))).toBe(true);
      expect(operation.responses["200"]).toBeDefined();
      expect(operation["x-ui-origin"].length).toBeGreaterThan(0);
    }
  });

  /**
   * The contract test that matters: `x-implemented` is a claim about this
   * repository, and nothing else checks it. A route deleted without the flag
   * being cleared would leave `/docs` promising an endpoint that 404s.
   */
  it("has a route handler for every operation marked implemented", () => {
    const implemented = listEndpoints().filter(
      (endpoint) => endpoint.operation["x-implemented"],
    );
    expect(implemented.length).toBeGreaterThan(0);

    for (const { path: route } of implemented) {
      const file = path.join("src/app", route, "route.ts");
      expect(existsSync(file), `${route} is marked implemented`).toBe(true);
    }
  });

  it("does not claim an unbuilt operation is implemented", () => {
    const unbuilt = listEndpoints().filter(
      (endpoint) => !endpoint.operation["x-implemented"],
    );
    for (const { path: route } of unbuilt) {
      expect(
        existsSync(path.join("src/app", route, "route.ts")),
        `${route} is built but still flagged as designed only`,
      ).toBe(false);
    }
  });
});

describe("GET /api/schema.mmd", () => {
  it("serves Mermaid source, not JSON", async () => {
    const response = await getSchema();
    expect(response.headers.get("content-type")).toContain("text/vnd.mermaid");
    expect(await response.text()).toMatch(/^%%[\s\S]*\nerDiagram\n/);
  });

  it("describes the tables the application actually queries", async () => {
    const diagram = await (await getSchema()).text();
    for (const table of ["PRODUCTS", "CATEGORIES", "BRANDS", "PROMOTIONS"]) {
      expect(diagram).toContain(`${table} {`);
    }
    expect(diagram).toContain("CATEGORIES ||--o{ PRODUCTS");
    expect(diagram).toContain("category_slug FK");
    expect(diagram).toContain("price_cents");
  });

  it("reports row counts that match the data", async () => {
    const diagram = await (await getSchema()).text();
    const products = /%% products: (\d+) rows/.exec(diagram)?.[1];
    expect(Number(products)).toBe(listProducts({ limit: 60 }).page.total);
  });

  it("marks nullable columns as nullable", async () => {
    const diagram = await (await getSchema()).text();
    expect(diagram).toMatch(/old_price_cents "nullable"/);
    expect(diagram).toMatch(/price_cents "required"/);
  });
});
