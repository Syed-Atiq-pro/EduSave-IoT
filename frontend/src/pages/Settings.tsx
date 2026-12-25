import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Cpu,
  Sparkles,
  Bell,
  Palette,
  UserCircle,
  LogOut,
  Save,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">Configure your college, devices, and preferences.</p>
        </div>
        <Button onClick={handleSave}>
          <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Changes"}
        </Button>
      </div>

      <Tabs defaultValue="college" className="w-full">
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/70 p-1.5">
          <TabsTrigger value="college"><Building2 className="mr-1.5 h-4 w-4" /> College</TabsTrigger>
          <TabsTrigger value="devices"><Cpu className="mr-1.5 h-4 w-4" /> Devices</TabsTrigger>
          <TabsTrigger value="ai"><Sparkles className="mr-1.5 h-4 w-4" /> AI Config</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="mr-1.5 h-4 w-4" /> Notifications</TabsTrigger>
          <TabsTrigger value="theme"><Palette className="mr-1.5 h-4 w-4" /> Theme</TabsTrigger>
          <TabsTrigger value="profile"><UserCircle className="mr-1.5 h-4 w-4" /> Profile</TabsTrigger>
        </TabsList>

        {/* College Information */}
        <TabsContent value="college">
          <Card>
            <CardHeader>
              <CardTitle>College Information</CardTitle>
              <CardDescription>Basic details about your institution.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>College Name</Label>
                <Input defaultValue="Potti Sriramulu Chalavadi Mallikarjuna Rao College of Engineering & Technology" />
              </div>
              <div className="space-y-2">
                <Label>Short Name</Label>
                <Input defaultValue="PSCMR CET" />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input defaultValue="Vijayawada" />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input defaultValue="Andhra Pradesh" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Total Classrooms Monitored</Label>
                <Input defaultValue="32" type="number" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Device Settings */}
        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle>Device Settings</CardTitle>
              <CardDescription>Defaults applied to all connected ESP32-S3 devices.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Auto-reconnect on signal loss</p>
                  <p className="text-xs text-muted-foreground">Devices attempt reconnection every 30s</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Firmware auto-update</p>
                  <p className="text-xs text-muted-foreground">Install updates during off-peak hours</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="space-y-2">
                <Label>Relay response delay (ms)</Label>
                <Input defaultValue="500" type="number" className="max-w-xs" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Configuration */}
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle>AI Configuration</CardTitle>
              <CardDescription>Tune occupancy detection sensitivity and thresholds.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Minimum confidence threshold (%)</Label>
                <Input defaultValue="90" type="number" className="max-w-xs" />
              </div>
              <div className="space-y-2">
                <Label>Empty-room grace period (minutes)</Label>
                <Input defaultValue="5" type="number" className="max-w-xs" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Zone-level detection</p>
                  <p className="text-xs text-muted-foreground">Track occupancy per zone, not just per room</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Choose what alerts you receive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {[
                { label: "Device offline alerts", desc: "Get notified when a camera or relay disconnects" },
                { label: "Daily energy summary", desc: "Receive a daily email with usage & savings" },
                { label: "AI confidence drops", desc: "Alert when detection confidence falls below threshold" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Theme */}
        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle>Theme Settings</CardTitle>
              <CardDescription>Switch between light and dark mode.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium">Dark Mode</p>
                  <p className="text-xs text-muted-foreground">Currently using {theme} mode</p>
                </div>
                <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Your administrator account details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {user?.name.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{user?.name}</p>
                  <p className="text-sm text-muted-foreground">{user?.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input defaultValue={user?.name} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input defaultValue={user?.email} type="email" />
                </div>
              </div>
              <div className="border-t border-border/60 pt-5">
                <Button variant="destructive" onClick={() => setLogoutOpen(true)}>
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmationDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Log out of EduSave?"
        description="You'll need to sign in again to access the dashboard."
        confirmLabel="Log out"
        variant="destructive"
        onConfirm={() => {
          logout();
          navigate("/login");
        }}
      />
    </div>
  );
}
