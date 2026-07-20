import { cn } from "@/lib/cn";

type ScoreBadgeProps = {
  value: number;
  label?: string;
  className?: string;
  size?: "sm" | "md";
};

export function ScoreBadge({
  value,
  label,
  className,
  size = "sm",
}: ScoreBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-[#0A66C2]/15 bg-[#0A66C2]/[0.06] font-semibold text-[#0A66C2]",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        className,
      )}
    >
      {label ? <span className="text-[#5a6b81]">{label}</span> : null}
      {value}
    </span>
  );
}

type StatusPillProps = {
  status: "ready" | "draft" | "saved";
};

const statusStyles = {
  ready: "bg-emerald-50 text-emerald-700 border-emerald-100",
  draft: "bg-amber-50 text-amber-700 border-amber-100",
  saved: "bg-[#0A66C2]/8 text-[#0A66C2] border-[#0A66C2]/15",
} as const;

export function StatusPill({ status }: StatusPillProps) {
  return (
    <span
      className={cn(
        "rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
        statusStyles[status],
      )}
    >
      {status}
    </span>
  );
}
