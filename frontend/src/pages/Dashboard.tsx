import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DoorOpen, Zap, Users, Cpu, Loader2 } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { ActivityPanel } from "@/components/dashboard/ActivityPanel";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { activityFeed } from "@/data/mockData";
import {
  apiGetClassrooms,
  apiGetSavings,
  apiGetWeeklyReport,
  type WeeklyReport,
  type SavingsSummary,
} from "@/lib/api";

export default function Dashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [classroomCount, setClassroomCount] = useState(0);
  const [weekly, setWeekly] = useState<WeeklyReport | null>(null);
  const [savings, setSavings] = useState<SavingsSummary | null>(null);

  async function loadAll() {
    setError(null);
    try {
      const [classrooms, weeklyData, savingsData] = await Promise.all([
        apiGetClassrooms(),
        apiGetWeeklyReport(),
        apiGetSavings(),
      ]);
      setClassroomCount(classrooms.length);
      setWeekly(weeklyData);
      setSavings(savingsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadAll();
    setIsRefreshing(false);
  };

  const weeklyChartData =
    weekly?.dailyBreakdown.map((d) => ({
      label: new Date(d.date).toLocaleDateString(undefined, { weekday: "short" }),
      value: d.units,
    })) ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Live overview of classroom occupancy, energy usage, and connected devices.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-sm">Loading dashboard...</span>
        </div>
      ) : (
        <>
          {/* Top statistics cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Classrooms Registered"
              value={classroomCount}
              suffix=""
              delta="Live from database"
              icon={DoorOpen}
              accent="primary"
            />
            <StatCard
              label="Energy Saved (30d)"
              value={savings?.unitsSaved ?? 0}
              suffix="kWh"
              delta="Live from database"
              icon={Zap}
              accent="success"
            />
            <StatCard
              label="Current Occupancy"
              value={0}
              suffix="— awaiting camera"
              delta="Needs ESP32 (Phase 3)"
              icon={Users}
              accent="warning"
            />
            <StatCard
              label="Devices Online"
              value={0}
              suffix="— Phase 3"
              delta="Needs ESP32 (Phase 3)"
              icon={Cpu}
              accent="danger"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Weekly Energy Usage" description="Real kWh consumed per day, last 7 days">
              {weeklyChartData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                      formatter={(value) => [`${value} kWh`, "Usage"]}
                    />
                    <Bar dataKey="value" fill="#2563EB" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[240px] items-center justify-center text-center text-sm text-muted-foreground">
                  No energy logs yet. Data will appear here once devices start reporting
                  <br />
                  (via <code className="rounded bg-secondary px-1">POST /api/energy</code>).
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Estimated Savings (30 days)"
              description="Actual usage vs. an always-on baseline"
            >
              {savings ? (
                <div className="flex h-[240px] flex-col items-center justify-center gap-2 text-center">
                  <p className="text-4xl font-bold text-primary">
                    ₹{savings.moneySaved.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {savings.unitsSaved} kWh saved vs. a baseline of{" "}
                    {savings.estimatedBaselineUnits} kWh
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Actual usage: {savings.actualUnitsConsumed} kWh over {savings.periodDays} days
                  </p>
                </div>
              ) : (
                <div className="flex h-[240px] items-center justify-center text-sm text-muted-foreground">
                  No data yet.
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Hourly Energy Consumption"
              description="Requires live sensor data — Phase 3"
            >
              <div className="flex h-[240px] items-center justify-center text-center text-sm text-muted-foreground">
                Hourly breakdown will populate once the ESP32-S3 camera module
                <br />
                starts streaming occupancy + energy data.
              </div>
            </ChartCard>

            <ChartCard
              title="Monthly Trends"
              description="Requires historical hardware data — Phase 3"
            >
              <div className="flex h-[240px] items-center justify-center text-center text-sm text-muted-foreground">
                Multi-month trends will appear after a full month of live data
                <br />
                collection from deployed classrooms.
              </div>
            </ChartCard>
          </div>

          {/* Activity + quick actions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ActivityPanel events={activityFeed} />
            </div>
            <QuickActions onRefresh={handleRefresh} isRefreshing={isRefreshing} />
          </div>
        </>
      )}
    </div>
  );
}
