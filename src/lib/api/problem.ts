/**
 * RFC 9457 problem details, the one error shape this API returns.
 *
 * `src/lib/openapi.ts` specifies a `Problem` for every failure because the
 * storefront has no error states at all — an unknown product id renders the
 * framework's unstyled 404. The contract only means something if the handlers
 * actually answer in this shape, so every route builds its errors here.
 */

export type FieldError = { field: string; message: string };

const TYPE_BASE = "https://farmart.example/problems";

export function problem({
  status,
  slug,
  title,
  detail,
  instance,
  errors,
}: {
  status: number;
  slug: string;
  title: string;
  detail?: string;
  instance?: string;
  errors?: FieldError[];
}): Response {
  return Response.json(
    {
      type: `${TYPE_BASE}/${slug}`,
      title,
      status,
      ...(detail ? { detail } : {}),
      ...(instance ? { instance } : {}),
      ...(errors?.length ? { errors } : {}),
    },
    {
      status,
      headers: { "content-type": "application/problem+json" },
    },
  );
}

export function badRequest(
  instance: string,
  errors: FieldError[],
  detail = "One or more query parameters could not be read.",
): Response {
  return problem({
    status: 400,
    slug: "invalid-query",
    title: "The query parameters could not be read.",
    detail,
    instance,
    errors,
  });
}
