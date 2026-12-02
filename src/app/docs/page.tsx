import type { Metadata } from "next";
import { ApiDocsBody } from "@/components/docs/api-docs-body";

export const metadata: Metadata = {
  title: "API Docs — Farmart",
  description:
    "The Farmart storefront API contract, rendered from the OpenAPI document served at /api/openapi.json.",
};

export default function ApiDocsPage() {
  return <ApiDocsBody />;
}
