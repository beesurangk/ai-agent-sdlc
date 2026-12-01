import type { Metadata } from "next";
import { DesignSystemBody } from "@/components/design/design-system-body";

export const metadata: Metadata = {
  title: "Farmart — Design System",
  description: "Living reference for the tokens and components in DESIGN.md.",
};

export default function DesignSystemPage() {
  return <DesignSystemBody />;
}
