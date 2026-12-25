import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  delta: string;
  icon: LucideIcon;
  accent: "primary" | "success" | "warning" | "danger";
}

const accentMap = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

// Glassmorphism KPI card used across the top of the Dashboard
export function StatCard({ label, value, suffix, delta, icon: Icon, accent }: StatCardProps) {
  return (
    <div className="glass-card group relative overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {value}
            {suffix && <span className="ml-1 text-base font-semibold text-muted-foreground">{suffix}</span>}
          </p>
        </div>
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", accentMap[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs font-medium text-success">
        <ArrowUpRight className="h-3.5 w-3.5" />
        <span className="text-muted-foreground">{delta}</span>
      </div>
    </div>
  );
}
