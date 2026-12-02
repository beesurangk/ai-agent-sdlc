"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { routeEdges, routeNodes, type RouteEdgeSpec } from "@/lib/site-map";
import { PageNode, type PageFlowNode } from "@/components/overview/page-node";
import { SelfLoopEdge } from "@/components/overview/self-loop-edge";

const nodeTypes = { page: PageNode };
const edgeTypes = { selfLoop: SelfLoopEdge };

const BRAND = "#f8b133";
const MUTED = "#62646b";
const LINE = "#e8e9ec";
const INK = "#1f2024";

/**
 * Which pair of handles an edge uses. Keeping the three kinds of link on
 * three different sides is what stops the labels piling up on each other:
 *
 *   route → route   bottom ↓ top     (the live chain, straight down)
 *   route → itself  bottom ↻ bottom  (a U under the node)
 *   dead link       left   → right   (out to the placeholder on the far left)
 *   back-link       right  → right   (around the outside)
 */
function handlesFor(spec: RouteEdgeSpec): Pick<Edge, "sourceHandle" | "targetHandle"> {
  if (spec.selfLoop) return { sourceHandle: "bottom-out", targetHandle: "bottom-in" };
  if (spec.dead) return { sourceHandle: "left-out", targetHandle: "right-in" };
  if (spec.backLink) return { sourceHandle: "right-out", targetHandle: "right-in" };
  return { sourceHandle: "bottom-out", targetHandle: "top-in" };
}

function toEdge(spec: RouteEdgeSpec): Edge {
  const stroke = spec.dead ? LINE : spec.selfLoop ? MUTED : BRAND;

  return {
    id: spec.id,
    source: spec.source,
    target: spec.target,
    label: spec.label,
    type: spec.selfLoop ? "selfLoop" : "smoothstep",
    animated: !spec.dead && !spec.selfLoop,
    ...handlesFor(spec),
    style: {
      stroke,
      strokeWidth: 2,
      strokeDasharray: spec.dead ? "5 5" : undefined,
    },
    labelShowBg: true,
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 3,
    labelBgStyle: { fill: "#ffffff", stroke: LINE },
    labelStyle: {
      fill: spec.dead ? MUTED : INK,
      fontSize: 10,
      fontWeight: 600,
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 16,
      height: 16,
      color: stroke,
    },
  };
}

export function UiFlow({ currentPath = "/overview" }: { currentPath?: string }) {
  const [selected, setSelected] = useState<RouteEdgeSpec | null>(null);

  const nodes = useMemo<PageFlowNode[]>(
    () =>
      routeNodes.map((spec) => ({
        id: spec.id,
        type: "page" as const,
        position: spec.position,
        data: {
          nodeId: spec.id,
          path: spec.path,
          label: spec.label,
          kind: spec.kind,
          pages: spec.pages,
          orphan: spec.orphan,
          current: spec.path === currentPath,
        },
      })),
    [currentPath],
  );

  const edges = useMemo(() => routeEdges.map(toEdge), []);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
      {/* React Flow's default pane colour is `light-dark(transparent, #141414)`,
          and the build polyfills that into a `prefers-color-scheme` media query
          — which ignores our `color-scheme: light`. Pin the variable instead,
          or the canvas goes black on a machine set to dark. */}
      <div
        className="h-[720px] overflow-hidden rounded-lg border border-line bg-surface"
        style={{ "--xy-background-color": "#f6f6f6" } as CSSProperties}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onEdgeClick={(_, edge) =>
            setSelected(routeEdges.find((e) => e.id === edge.id) ?? null)
          }
          fitView
          fitViewOptions={{ padding: 0.08 }}
          minZoom={0.1}
          nodesDraggable
          nodesConnectable={false}
          elementsSelectable
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color={LINE}
            bgColor="#f6f6f6"
          />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      <aside className="flex flex-col gap-4">
        <div className="rounded-lg border border-line p-3">
          <h2 className="text-[11px] font-bold text-ink">Legend</h2>
          <ul className="mt-2 space-y-2 text-[10px] text-muted">
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-6 shrink-0 rounded-full bg-brand" />
              A working link between pages
            </li>
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-6 shrink-0 rounded-full bg-muted" />
              A page linking back to itself
            </li>
            <li className="flex items-center gap-2">
              <span
                className="h-0 w-6 shrink-0 border-t-2 border-dashed"
                style={{ borderColor: LINE }}
              />
              <span>
                <code>href=&quot;#&quot;</code> — renders, navigates nowhere
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-line p-3">
          <h2 className="text-[11px] font-bold text-ink">Link source</h2>
          {selected ? (
            <>
              <p className="mt-2 text-[10px] font-semibold text-ink">
                {selected.label}
              </p>
              <ul className="mt-2 space-y-1">
                {selected.origins.map((origin) => (
                  <li
                    key={origin}
                    className="break-all text-[10px] leading-relaxed text-muted"
                  >
                    <code>{origin}</code>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Click an edge to list every file and line that creates it.
            </p>
          )}
        </div>

        <p className="text-[10px] leading-relaxed text-muted">
          Each node is the real page, rendered at desktop width and scaled down
          — not a mock-up. Drag to rearrange, scroll to zoom. The layout resets
          on reload.
        </p>
      </aside>
    </div>
  );
}
