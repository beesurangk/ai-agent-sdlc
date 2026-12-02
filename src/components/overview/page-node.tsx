"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { RouteKind } from "@/lib/site-map";
import { PageFrame } from "@/components/overview/page-frame";
import { previews } from "@/components/overview/page-previews";

export type PageNodeData = {
  nodeId: string;
  path: string;
  label: string;
  kind: RouteKind;
  pages: number;
  orphan?: boolean;
  /** Highlights the node the viewer is currently on. */
  current?: boolean;
};

export type PageFlowNode = Node<PageNodeData, "page">;

const PREVIEW_WIDTH = 360;

/** The handle ids edges pair up with. See `ui-flow.tsx` for who uses which. */
const handleClass = "!h-1.5 !w-1.5 !border-0 !bg-line";

export function PageNode({ data }: NodeProps<PageFlowNode>) {
  const Preview = previews[data.nodeId];
  const placeholder = data.kind === "placeholder";

  return (
    <article
      className={`overflow-hidden rounded-lg border bg-white ${
        placeholder
          ? "border-dashed border-line"
          : data.current
            ? "border-brand shadow-card-hover"
            : "border-line shadow-raised"
      }`}
      style={{ width: PREVIEW_WIDTH }}
    >
      <Handle
        id="top-in"
        type="target"
        position={Position.Top}
        className={handleClass}
      />
      <Handle
        id="right-in"
        type="target"
        position={Position.Right}
        className={handleClass}
      />
      <Handle
        id="bottom-out"
        type="source"
        position={Position.Bottom}
        style={{ left: "35%" }}
        className={handleClass}
      />
      <Handle
        id="bottom-in"
        type="target"
        position={Position.Bottom}
        style={{ left: "65%" }}
        className={handleClass}
      />
      <Handle
        id="left-out"
        type="source"
        position={Position.Left}
        className={handleClass}
      />
      <Handle
        id="right-out"
        type="source"
        position={Position.Right}
        className={handleClass}
      />

      {/* Browser chrome, so the frame below reads as a page and not a card. */}
      <div className="flex items-center gap-2 border-b border-line bg-surface px-3.5 py-2.5">
        <span className="flex gap-1" aria-hidden>
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
        </span>
        <code
          className={`min-w-0 flex-1 truncate text-[11px] font-bold ${
            placeholder ? "text-muted" : "text-ink"
          }`}
        >
          {data.path}
        </code>
        {data.current ? (
          <span className="shrink-0 rounded-sm bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
            You
          </span>
        ) : null}
      </div>

      {Preview ? (
        <PageFrame width={PREVIEW_WIDTH} virtualHeight={1000}>
          <Preview />
        </PageFrame>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5">
        <p className="text-[11px] font-semibold text-ink">{data.label}</p>
        {!placeholder ? (
          <p className="text-[10px] text-muted tabular-nums">
            {data.pages} {data.pages === 1 ? "page" : "pages"}
          </p>
        ) : null}
        {data.orphan ? (
          <span className="rounded-sm border border-line px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
            No inbound link
          </span>
        ) : null}
      </div>
    </article>
  );
}
