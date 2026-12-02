"use client";

import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from "@xyflow/react";

/**
 * React Flow's built-in edge types collapse to nothing when source and target
 * are the same node, so the "Related Products" link — a product page pointing
 * at other product pages — needs a hand-drawn arc.
 */
export function SelfLoopEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  label,
  markerEnd,
  style,
}: EdgeProps) {
  const radius = 62;
  const path = [
    `M ${sourceX} ${sourceY}`,
    `C ${sourceX + radius} ${sourceY + radius}`,
    `${targetX - radius} ${sourceY + radius}`,
    `${targetX} ${sourceY}`,
  ].join(" ");

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            transform: `translate(-50%, -50%) translate(${(sourceX + targetX) / 2}px, ${sourceY + radius * 0.78}px)`,
          }}
          className="pointer-events-none absolute rounded-sm border border-line bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted"
        >
          {typeof label === "string" ? label : null}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
