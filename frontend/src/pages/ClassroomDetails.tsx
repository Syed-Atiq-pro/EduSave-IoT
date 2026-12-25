import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Video,
  VideoOff,
  Users,
  Thermometer,
  Droplets,
  Zap,
  Lightbulb,
  Fan,
  Cpu,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { classrooms, zonesByClassroom, timelineByClassroom } from "@/data/mockData";

const timelineIcon = {
  occupancy: Users,
  light: Lightbulb,
  fan: Fan,
  ai: Cpu,
  alert: AlertTriangle,
};

export default function ClassroomDetails() {
  const { id } = useParams<{ id: string }>();
  const classroom = classrooms.find((c) => c.id === id);
  const zones = (id && zonesByClassroom[id]) || [];
  const timeline = (id && timelineByClassroom[id]) || [];

  if (!classroom) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Classroom not found"
        description="This classroom doesn't exist in the system, or may have been removed."
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link
          to="/classrooms"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight">{classroom.name}</h1>
            <StatusBadge status={classroom.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {classroom.block} &middot; {classroom.floor}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Live camera + zone map */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Live Camera Feed</CardTitle>
              {classroom.cameraOnline ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> Live
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-medium text-danger">Offline</span>
              )}
            </CardHeader>
            <CardContent>
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-secondary">
                {classroom.cameraOnline ? (
                  <div className="flex flex-col items-center gap-2 text-white/40">
                    <Video className="h-10 w-10" />
                    <p className="text-xs">ESP32-S3 AI Camera Feed Placeholder</p>
                    <p className="font-mono text-[10px]">
                      {classroom.studentCount} students detected &middot; {classroom.aiConfidence}% confidence
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/40">
                    <VideoOff className="h-10 w-10" />
                    <p className="text-xs">Camera signal lost</p>
                  </div>
                )}
                <div className="absolute left-3 top-3 rounded-md bg-black/40 px-2 py-1 font-mono text-[10px] text-white">
                  CAM-{classroom.id.toUpperCase()}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Zone Map (4 Zones)</CardTitle>
            </CardHeader>
            <CardContent>
              {zones.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {zones.map((zone) => (
                    <div
                      key={zone.id}
                      className={cn(
                        "rounded-xl border p-4 transition-colors",
                        zone.occupied ? "border-primary/30 bg-primary/5" : "border-border bg-muted/40"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{zone.label}</p>
                        <StatusBadge status={zone.occupied ? "occupied" : "empty"} pulse={false} />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {zone.studentCount}</span>
                        <span className="flex items-center gap-1"><Lightbulb className="h-3.5 w-3.5" /> {zone.light}</span>
                        <span className="flex items-center gap-1"><Fan className="h-3.5 w-3.5" /> {zone.fan}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Zone data unavailable for this classroom.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {timeline.length > 0 ? (
                <ol className="relative space-y-5 border-l border-border pl-5">
                  {timeline.map((event) => {
                    const Icon = timelineIcon[event.icon];
                    return (
                      <li key={event.id} className="relative">
                        <span className="absolute -left-[27px] flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                          <Icon className="h-3 w-3" />
                        </span>
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.description}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="h-3 w-3" /> {event.time}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">No recent timeline events.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side panel: stats + relay/device controls */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Readings</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/60 p-3">
                <Users className="h-4 w-4 text-primary" />
                <p className="mt-2 text-lg font-bold">{classroom.studentCount}/{classroom.capacity}</p>
                <p className="text-[11px] text-muted-foreground">Occupancy</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <Thermometer className="h-4 w-4 text-warning" />
                <p className="mt-2 text-lg font-bold">{classroom.temperature}°C</p>
                <p className="text-[11px] text-muted-foreground">Temperature</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <Droplets className="h-4 w-4 text-primary" />
                <p className="mt-2 text-lg font-bold">{classroom.humidity}%</p>
                <p className="text-[11px] text-muted-foreground">Humidity</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <Zap className="h-4 w-4 text-success" />
                <p className="mt-2 text-lg font-bold">{classroom.energyUsageKwh} kWh</p>
                <p className="text-[11px] text-muted-foreground">Energy Now</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Relay &amp; Device Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Lightbulb className="h-4 w-4 text-warning" />
                  <div>
                    <p className="text-sm font-medium">Lights</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{classroom.light}</p>
                  </div>
                </div>
                <Switch checked={classroom.light !== "off"} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Fan className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Fan</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{classroom.fan}</p>
                  </div>
                </div>
                <Switch checked={classroom.fan !== "off"} />
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-4">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-4 w-4 text-success" />
                  <div>
                    <p className="text-sm font-medium">AI Detection</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{classroom.aiDetection}</p>
                  </div>
                </div>
                <StatusBadge
                  status={classroom.aiDetection === "active" ? "active" : classroom.aiDetection === "calibrating" ? "calibrating" : "offline"}
                  pulse={false}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
