import { useState } from "react";
import { Hand, Sparkles, Power, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { cn } from "@/lib/utils";
import type { Mode } from "@/types";

interface QuickActionsProps {
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function QuickActions({ onRefresh, isRefreshing }: QuickActionsProps) {
  const [mode, setMode] = useState<Mode>("auto");
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        <Button
          variant={mode === "manual" ? "default" : "outline"}
          className="h-auto flex-col gap-2 py-4"
          onClick={() => setMode("manual")}
        >
          <Hand className="h-5 w-5" />
          <span>Manual Mode</span>
        </Button>

        <Button
          variant={mode === "auto" ? "default" : "outline"}
          className="h-auto flex-col gap-2 py-4"
          onClick={() => setMode("auto")}
        >
          <Sparkles className="h-5 w-5" />
          <span>Auto Mode</span>
        </Button>

        <Button
          variant="destructive"
          className={cn("h-auto flex-col gap-2 py-4", emergencyActive && "animate-pulse-ring")}
          onClick={() => setEmergencyOpen(true)}
        >
          <Power className="h-5 w-5" />
          <span>{emergencyActive ? "Power OFF Active" : "Emergency OFF"}</span>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-2 py-4"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={cn("h-5 w-5", isRefreshing && "animate-spin")} />
          <span>Refresh Data</span>
        </Button>
      </CardContent>

      <ConfirmationDialog
        open={emergencyOpen}
        onOpenChange={setEmergencyOpen}
        title="Trigger Emergency OFF?"
        description="This will immediately switch OFF all lights and fans across every connected classroom. Use only in an emergency."
        confirmLabel="Yes, switch off everything"
        variant="destructive"
        onConfirm={() => setEmergencyActive(true)}
      />
    </Card>
  );
}
