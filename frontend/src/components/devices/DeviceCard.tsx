import { Camera, Router, Radio, Cpu as CpuIcon, Signal, BatteryMedium } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { DeviceInfo } from "@/types";

const typeIcon = {
  camera: Camera,
  relay: Router,
  sensor: Radio,
  controller: CpuIcon,
};

export function DeviceCard({ device }: { device: DeviceInfo }) {
  const Icon = typeIcon[device.type];
  const statusKind = device.status === "online" ? "online" : device.status === "warning" ? "warning" : "offline";

  return (
    <Card className="transition-all duration-300 hover:-translate-y-1 hover:shadow-glass-lg">
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">{device.name}</p>
            <p className="text-xs text-muted-foreground">{device.classroom}</p>
          </div>
        </div>
        <StatusBadge status={statusKind} />
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-muted-foreground">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Signal className="h-3.5 w-3.5" /> Firmware</span>
          <span className="font-medium text-foreground">{device.firmware}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5"><BatteryMedium className="h-3.5 w-3.5" /> Power</span>
          <span className="font-medium text-foreground">{device.batteryOrPower}%</span>
        </div>
        <div className="flex items-center justify-between border-t border-border/60 pt-2">
          <span>Last ping</span>
          <span className="font-medium text-foreground">{device.lastPing}</span>
        </div>
      </CardContent>
    </Card>
  );
}
