import type { ReactNode } from "react";
import { ArrowButtons } from "@/components/ui/arrow-buttons";

export function SectionHeader({
  title,
  linkLabel = "All Offers",
  children,
}: {
  title: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
      <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {title}
      </h2>
      <a
        href="#"
        className="text-xs font-medium text-muted underline-offset-4 hover:text-brand hover:underline"
      >
        {linkLabel} ›
      </a>
      {children}
      <div className="ml-auto hidden sm:block">
        <ArrowButtons />
      </div>
    </div>
  );
}
