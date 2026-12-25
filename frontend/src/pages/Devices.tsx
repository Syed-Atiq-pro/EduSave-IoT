import { useMemo, useState } from "react";
import { Search, Cpu, Wifi, WifiOff, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DeviceCard } from "@/components/devices/DeviceCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { devices } from "@/data/mockData";

const filters = [
  { key: "all", label: "All Devices" },
  { key: "online", label: "Online" },
  { key: "warning", label: "Warning" },
  { key: "offline", label: "Offline" },
] as const;

export default function Devices() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");

  const filtered = useMemo(() => {
    return devices.filter((d) => {
      const matchesFilter = filter === "all" || d.status === filter;
      const matchesQuery =
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.classroom.toLowerCase().includes(query.toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [query, filter]);

  const summary = {
    total: devices.length,
    online: devices.filter((d) => d.status === "online").length,
    warning: devices.filter((d) => d.status === "warning").length,
    offline: devices.filter((d) => d.status === "offline").length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Devices</h1>
          <p className="text-sm text-muted-foreground">
            ESP32-S3 cameras, relay modules, sensors, and controllers across campus.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search devices..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="glass-card border-0 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Cpu className="h-5 w-5" /></div>
            <div><p className="text-lg font-bold">{summary.total}</p><p className="text-xs text-muted-foreground">Total</p></div>
          </div>
        </Card>
        <Card className="glass-card border-0 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success"><Wifi className="h-5 w-5" /></div>
            <div><p className="text-lg font-bold">{summary.online}</p><p className="text-xs text-muted-foreground">Online</p></div>
          </div>
        </Card>
        <Card className="glass-card border-0 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning"><AlertTriangle className="h-5 w-5" /></div>
            <div><p className="text-lg font-bold">{summary.warning}</p><p className="text-xs text-muted-foreground">Warning</p></div>
          </div>
        </Card>
        <Card className="glass-card border-0 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger"><WifiOff className="h-5 w-5" /></div>
            <div><p className="text-lg font-bold">{summary.offline}</p><p className="text-xs text-muted-foreground">Offline</p></div>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Button
            key={f.key}
            size="sm"
            variant={filter === f.key ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No devices found"
          description="Try adjusting your search or filter."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery("");
            setFilter("all");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((device) => (
            <DeviceCard key={device.id} device={device} />
          ))}
        </div>
      )}
    </div>
  );
}
