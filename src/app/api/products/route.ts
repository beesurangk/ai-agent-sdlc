import { badRequest } from "@/lib/api/problem";
import {
  listProducts,
  rails,
  sorts,
  type Rail,
  type Sort,
} from "@/lib/db/queries";

/**
 * `GET /api/products` — the one read behind every product rail and the search.
 *
 * Implements the operation of the same name in `src/lib/openapi.ts`: `rail`,
 * `category`, `q`, `sort`, `page` and `limit`, answering `{ items, page }`.
 * Every rejected parameter comes back as an RFC 9457 problem naming the field,
 * because "400" on its own tells a client nothing.
 */

const MAX_LIMIT = 60;
const MAX_QUERY = 120;

type FieldError = { field: string; message: string };

function parseInteger(
  raw: string | null,
  field: string,
  { min, max, fallback }: { min: number; max: number; fallback: number },
  errors: FieldError[],
): number {
  if (raw === null) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    errors.push({
      field,
      message: `Must be an integer between ${min} and ${max}.`,
    });
    return fallback;
  }
  return value;
}

export function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const errors: FieldError[] = [];

  const rail = params.get("rail");
  if (rail !== null && !rails.includes(rail as Rail)) {
    errors.push({ field: "rail", message: `Must be one of ${rails.join(", ")}.` });
  }

  const sort = params.get("sort");
  if (sort !== null && !sorts.includes(sort as Sort)) {
    errors.push({ field: "sort", message: `Must be one of ${sorts.join(", ")}.` });
  }

  const q = params.get("q");
  if (q !== null && (q.length < 1 || q.length > MAX_QUERY)) {
    errors.push({
      field: "q",
      message: `Must be between 1 and ${MAX_QUERY} characters.`,
    });
  }

  const page = parseInteger(
    params.get("page"),
    "page",
    { min: 1, max: 10_000, fallback: 1 },
    errors,
  );
  const limit = parseInteger(
    params.get("limit"),
    "limit",
    { min: 1, max: MAX_LIMIT, fallback: 6 },
    errors,
  );

  if (errors.length) return badRequest(url.pathname + url.search, errors);

  return Response.json(
    listProducts({
      rail: (rail as Rail) ?? undefined,
      category: params.get("category") ?? undefined,
      q: q ?? undefined,
      sort: (sort as Sort) ?? undefined,
      page,
      limit,
    }),
  );
}
