import { Link } from "react-router-dom";
import { Users, Lightbulb, Fan, Thermometer, Clock, Camera, CameraOff } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";
import type { Classroom } from "@/types";

export function ClassroomCard({ classroom }: { classroom: Classroom }) {
  const isOffline = classroom.status === "offline";

  return (
    <Link to={`/classrooms/${classroom.id}`}>
      <Card className="group h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-glass-lg">
        <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
          <div>
            <p className="font-display text-base font-semibold">{classroom.name}</p>
            <p className="text-xs text-muted-foreground">
              {classroom.block} &middot; {classroom.floor}
            </p>
          </div>
          <StatusBadge status={classroom.status} />
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2">
              <Users className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm font-semibold leading-none">
                  {classroom.studentCount}/{classroom.capacity}
                </p>
                <p className="text-[10px] text-muted-foreground">Students</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2">
              <Thermometer className="h-4 w-4 text-warning" />
              <div>
                <p className="text-sm font-semibold leading-none">
                  {isOffline ? "—" : `${classroom.temperature}°C`}
                </p>
                <p className="text-[10px] text-muted-foreground">Temp</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <Lightbulb className={cn("h-4 w-4", classroom.light === "on" ? "text-warning" : "text-muted-foreground")} />
              <span className="capitalize text-muted-foreground">{classroom.light}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Fan className={cn("h-4 w-4", classroom.fan !== "off" ? "text-primary" : "text-muted-foreground")} />
              <span className="capitalize text-muted-foreground">{classroom.fan}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {classroom.cameraOnline ? (
                <Camera className="h-4 w-4 text-success" />
              ) : (
                <CameraOff className="h-4 w-4 text-danger" />
              )}
              <span className="text-muted-foreground">{classroom.aiConfidence.toFixed(0)}%</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Updated {classroom.lastUpdated}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
