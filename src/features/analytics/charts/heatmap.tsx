"use client";

import { cn } from "@/lib/cn";

type HeatmapProps = {
  cells: Array<{ id: string; label: string; value: number }>;
  className?: string;
};

function intensity(value: number, max: number) {
  if (value <= 0 || max <= 0) return "bg-[#0a1a2f]/[0.04]";
  const ratio = value / max;
  if (ratio < 0.25) return "bg-[#0A66C2]/20";
  if (ratio < 0.5) return "bg-[#0A66C2]/40";
  if (ratio < 0.75) return "bg-[#0A66C2]/65";
  return "bg-[#0A66C2]";
}

export function Heatmap({ cells, className }: HeatmapProps) {
  const max = Math.max(...cells.map((cell) => cell.value), 1);
  return (
    <div
      className={cn("grid grid-cols-7 gap-1.5 sm:grid-cols-10", className)}
      role="list"
      aria-label="Activity heatmap"
    >
      {cells.map((cell) => (
        <div
          key={cell.id}
          role="listitem"
          title={`${cell.label}: ${cell.value}`}
          aria-label={`${cell.label}: ${cell.value}`}
          className={cn(
            "aspect-square rounded-md border border-[#0a1a2f]/5",
            intensity(cell.value, max),
            cell.value > max * 0.5 ? "text-white" : "text-[#5a6b81]",
          )}
        />
      ))}
    </div>
  );
}
