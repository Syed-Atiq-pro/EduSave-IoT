import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PolarAngleAxis,
} from "recharts";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { Badge } from "@/components/ui/badge";
import {
  energyConsumptionData,
  weeklyUsageData,
  monthlyTrendsData,
  yearlyUsageData,
  aiAccuracyData,
  occupancyTrendData,
  dailySavingsData,
} from "@/data/mockData";

const tooltipStyle = { borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 };

export default function Analytics() {
  const latestAccuracy = aiAccuracyData[aiAccuracyData.length - 1].value as number;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Deep-dive into energy usage, AI performance, and occupancy patterns.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Daily Energy Usage" description="kWh consumed by hour, today">
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={energyConsumptionData}>
              <defs>
                <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} fill="url(#dailyFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Usage" description="Total kWh consumed per week, this month">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={weeklyUsageData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#2563EB" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Usage" description="Usage vs. savings (kWh), last 6 months">
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={monthlyTrendsData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="usage" stroke="#0F172A" strokeWidth={2} dot={false} name="Usage" />
              <Line type="monotone" dataKey="savings" stroke="#22C55E" strokeWidth={2.5} dot={false} name="Savings" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Yearly Usage" description="Total annual consumption (kWh), 5-year trend">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={yearlyUsageData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#0F172A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="AI Detection Accuracy"
          description="Weekly model confidence trend"
          action={<Badge variant="success">{latestAccuracy}% latest</Badge>}
        >
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={aiAccuracyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[85, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Accuracy"]} />
              <Line type="monotone" dataKey="value" stroke="#22C55E" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Occupancy Trends" description="Average students detected per hour">
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={occupancyTrendData}>
              <defs>
                <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="value" stroke="#F59E0B" strokeWidth={2.5} fill="url(#occFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Energy Savings" description="Daily kWh saved, last 7 days" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={dailySavingsData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#22C55E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Savings Efficiency" description="Overall reduction vs. baseline">
          <ResponsiveContainer width="100%" height={230}>
            <RadialBarChart
              innerRadius="65%"
              outerRadius="100%"
              data={[{ name: "Efficiency", value: 42, fill: "#2563EB" }]}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar background dataKey="value" cornerRadius={12} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadialBarChart>
          </ResponsiveContainer>
          <p className="-mt-16 text-center font-display text-3xl font-bold text-primary">42%</p>
          <p className="text-center text-xs text-muted-foreground">energy reduction vs. baseline</p>
        </ChartCard>
      </div>
    </div>
  );
}
