import { useEffect, useMemo, useState } from "react";
import { Search, DoorOpen, Plus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClassroomCard } from "@/components/classroom/ClassroomCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
import { apiGetClassrooms, apiCreateClassroom, type BackendClassroom } from "@/lib/api";
import type { Classroom } from "@/types";

const filters = [
  { key: "all", label: "All" },
  { key: "occupied", label: "Occupied" },
  { key: "empty", label: "Empty" },
  { key: "offline", label: "Offline" },
] as const;

// Backend only knows the static config of a room right now (fans, lights, zones,
// building, floor). Live occupancy/temperature/AI fields come later from the
// ESP32-S3 + YOLOv8 camera (Phase 3) — until then we show sensible placeholders.
function mapBackendClassroom(c: BackendClassroom): Classroom {
  return {
    id: c.classroomId,
    name: c.classroomName,
    block: c.building,
    floor: `Floor ${c.floor}`,
    status: c.status === "active" ? "empty" : "offline",
    studentCount: 0,
    capacity: c.totalZones * 30,
    aiDetection: "calibrating",
    aiConfidence: 0,
    light: "off",
    fan: "off",
    temperature: 0,
    humidity: 0,
    energyUsageKwh: 0,
    lastUpdated: "Awaiting camera data",
    cameraOnline: false,
  };
}

export default function Classrooms() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    classroomName: "",
    building: "",
    floor: "1",
    totalFans: "4",
    totalLights: "6",
    totalZones: "2",
  });

  async function loadClassrooms() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGetClassrooms();
      setClassrooms(data.map(mapBackendClassroom));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load classrooms.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClassrooms();
  }, []);

  const filtered = useMemo(() => {
    return classrooms.filter((c) => {
      const matchesFilter = filter === "all" || c.status === filter;
      const matchesQuery =
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.block.toLowerCase().includes(query.toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [query, filter, classrooms]);

  async function handleCreate() {
    if (!form.classroomName || !form.building) return;
    setSaving(true);
    try {
      await apiCreateClassroom({
        classroomName: form.classroomName,
        building: form.building,
        floor: Number(form.floor),
        totalFans: Number(form.totalFans),
        totalLights: Number(form.totalLights),
        totalZones: Number(form.totalZones),
        status: "active",
      });
      setShowForm(false);
      setForm({ classroomName: "", building: "", floor: "1", totalFans: "4", totalLights: "6", totalZones: "2" });
      await loadClassrooms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create classroom.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Classroom Monitoring</h1>
          <p className="text-sm text-muted-foreground">
            Live status of every AI-monitored classroom across campus.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search classroom or block..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setShowForm((s) => !s)}>
            <Plus className="h-4 w-4" />
            New
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
          <Input
            placeholder="Classroom name (e.g. Room 101)"
            value={form.classroomName}
            onChange={(e) => setForm((f) => ({ ...f, classroomName: e.target.value }))}
          />
          <Input
            placeholder="Building (e.g. Main Block)"
            value={form.building}
            onChange={(e) => setForm((f) => ({ ...f, building: e.target.value }))}
          />
          <Input
            placeholder="Floor"
            type="number"
            value={form.floor}
            onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))}
          />
          <Input
            placeholder="Total fans"
            type="number"
            value={form.totalFans}
            onChange={(e) => setForm((f) => ({ ...f, totalFans: e.target.value }))}
          />
          <Input
            placeholder="Total lights"
            type="number"
            value={form.totalLights}
            onChange={(e) => setForm((f) => ({ ...f, totalLights: e.target.value }))}
          />
          <Input
            placeholder="Total zones"
            type="number"
            value={form.totalZones}
            onChange={(e) => setForm((f) => ({ ...f, totalZones: e.target.value }))}
          />
          <div className="sm:col-span-3 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? "Saving..." : "Create classroom"}
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Button
            key={f.key}
            size="sm"
            variant={filter === f.key ? "default" : "outline"}
            onClick={() => setFilter(f.key)}
            className={cn("rounded-full")}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-sm">Loading classrooms...</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No classrooms found"
          description="Add your first classroom, or adjust your search/filter."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery("");
            setFilter("all");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((classroom) => (
            <ClassroomCard key={classroom.id} classroom={classroom} />
          ))}
        </div>
      )}
    </div>
  );
}
