import { cn } from "@/lib/utils";

type StatusKind = "occupied" | "empty" | "offline" | "online" | "warning" | "active" | "calibrating";

const statusConfig: Record<StatusKind, { label: string; dot: string; className: string }> = {
  occupied: { label: "Occupied", dot: "bg-success", className: "bg-success/10 text-success border-success/20" },
  online: { label: "Online", dot: "bg-success", className: "bg-success/10 text-success border-success/20" },
  active: { label: "Active", dot: "bg-success", className: "bg-success/10 text-success border-success/20" },
  empty: { label: "Empty", dot: "bg-slate-400", className: "bg-slate-400/10 text-slate-500 dark:text-slate-400 border-slate-400/20" },
  warning: { label: "Warning", dot: "bg-warning", className: "bg-warning/10 text-warning border-warning/20" },
  calibrating: { label: "Calibrating", dot: "bg-warning", className: "bg-warning/10 text-warning border-warning/20" },
  offline: { label: "Offline", dot: "bg-danger", className: "bg-danger/10 text-danger border-danger/20" },
};

interface StatusBadgeProps {
  status: StatusKind;
  pulse?: boolean;
  className?: string;
}

// Reusable colored status indicator used across classroom cards, device cards, and details pages
export function StatusBadge({ status, pulse = true, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        config.className,
        className
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && status !== "offline" && status !== "empty" && (
          <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-60", config.dot)} />
        )}
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", config.dot)} />
      </span>
      {config.label}
    </span>
  );
}
