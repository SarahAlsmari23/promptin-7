"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

type BarChartProps = {
  items: Array<{ id: string; label: string; value: number; color?: string }>;
  max?: number;
  className?: string;
  unit?: string;
};

export function BarChart({ items, max, className, unit = "" }: BarChartProps) {
  const [hover, setHover] = useState<string | null>(null);
  const ceiling = max ?? Math.max(...items.map((item) => item.value), 1);

  return (
    <div
      className={cn("space-y-2.5", className)}
      role="list"
      aria-label="Bar chart"
    >
      {items.map((item) => {
        const width = Math.max(4, (item.value / ceiling) * 100);
        const active = hover === item.id;
        return (
          <div
            key={item.id}
            role="listitem"
            className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-2"
            onMouseEnter={() => setHover(item.id)}
            onMouseLeave={() => setHover(null)}
          >
            <p className="truncate text-xs font-medium text-[#5a6b81]">
              {item.label}
            </p>
            <div className="h-2.5 overflow-hidden rounded-full bg-[#0a1a2f]/[0.06]">
              <div
                className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                style={{
                  width: `${width}%`,
                  background: item.color ?? "#0A66C2",
                  opacity: active ? 1 : 0.9,
                }}
              />
            </div>
            <p className="w-10 text-right text-xs font-semibold text-[#0a1a2f]">
              {Math.round(item.value)}
              {unit}
            </p>
          </div>
        );
      })}
    </div>
  );
}
