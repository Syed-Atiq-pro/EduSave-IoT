import { Lightbulb, Fan, Cpu, AlertTriangle, Info } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ActivityEvent } from "@/types";

const iconMap = {
  light: Lightbulb,
  fan: Fan,
  ai: Cpu,
  system: Info,
  alert: AlertTriangle,
};

const severityMap = {
  info: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

export function ActivityPanel({ events }: { events: ActivityEvent[] }) {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {events.map((event) => {
            const Icon = iconMap[event.type];
            return (
              <li
                key={event.id}
                className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted"
              >
                <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", severityMap[event.severity])}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{event.classroomName}</span>{" "}
                    <span className="text-muted-foreground">{event.message}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{event.timestamp}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
