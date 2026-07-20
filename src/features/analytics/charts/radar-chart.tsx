"use client";

import { cn } from "@/lib/cn";

type RadarChartProps = {
  axes: Array<{ key: string; label: string; value: number; max?: number }>;
  className?: string;
  size?: number;
};

export function RadarChart({ axes, className, size = 260 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.36;
  const levels = 4;

  const point = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index / axes.length) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const polygon = axes
    .map((axis, index) => {
      const ratio = Math.min(1, axis.value / (axis.max ?? 20));
      const p = point(index, ratio);
      return `${p.x},${p.y}`;
    })
    .join(" ");

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        preserveAspectRatio="xMidYMid meet"
        className="h-auto w-full max-w-[280px]"
        style={{
          display: "block",
          width: "100%",
          maxWidth: 280,
          height: "auto",
          maxHeight: 280,
        }}
        role="img"
        aria-label="RCTCF radar chart"
      >
        {Array.from({ length: levels }).map((_, level) => {
          const ratio = (level + 1) / levels;
          const ring = axes
            .map((_, index) => {
              const p = point(index, ratio);
              return `${p.x},${p.y}`;
            })
            .join(" ");
          return (
            <polygon
              key={level}
              points={ring}
              fill="none"
              stroke="rgba(10,26,47,0.08)"
            />
          );
        })}
        {axes.map((axis, index) => {
          const outer = point(index, 1);
          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(10,26,47,0.08)"
              />
              <text
                x={point(index, 1.18).x}
                y={point(index, 1.18).y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                className="fill-[#5a6b81]"
              >
                {axis.label}
              </text>
            </g>
          );
        })}
        <polygon
          points={polygon}
          fill="rgba(10,102,194,0.18)"
          stroke="#0A66C2"
          strokeWidth="2"
        />
        {axes.map((axis, index) => {
          const p = point(index, Math.min(1, axis.value / (axis.max ?? 20)));
          return (
            <circle key={axis.key} cx={p.x} cy={p.y} r="3.5" fill="#0A66C2" />
          );
        })}
      </svg>
    </div>
  );
}
