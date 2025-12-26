import SingleProjectLayout from "@/components/SingleProjectLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Lock, Bell, Database } from "lucide-react";
import { toast } from "sonner";

export default function SingleProjectSettings() {
  const handleSaveSettings = () => {
    toast.success("Settings saved successfully");
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600 mt-2">
            Configure project settings and preferences
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
                <CardDescription>
                  Basic information about your project
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    defaultValue="Production Monitoring"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="project-desc">Description</Label>
                  <Textarea
                    id="project-desc"
                    defaultValue="Main production environment monitoring and statistics collection"
                    className="mt-2"
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="project-owner">Project Owner</Label>
                  <Input
                    id="project-owner"
                    defaultValue="admin"
                    disabled
                    className="mt-2"
                  />
                </div>
                <Button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>
                  Control access and security parameters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Require API Key Authentication
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      All agents must provide valid API key
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Enable SSL/TLS Verification
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Verify SSL certificates for agent connections
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      IP Whitelist
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Restrict agent connections to specific IPs
                    </p>
                  </div>
                  <Switch />
                </div>

                <div>
                  <Label htmlFor="ip-list">Whitelisted IPs</Label>
                  <Textarea
                    id="ip-list"
                    placeholder="192.168.1.0/24&#10;10.0.0.0/8"
                    className="mt-2"
                    rows={4}
                  />
                </div>

                <Button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Control how you receive alerts and notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Email Notifications
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Receive alerts via email
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Critical Alerts Only
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Only notify for critical issues
                    </p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Agent Offline Alerts
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Alert when agents go offline
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      High Resource Usage Alerts
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Alert when CPU/Memory exceeds threshold
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div>
                  <Label htmlFor="alert-email">Alert Email Address</Label>
                  <Input
                    id="alert-email"
                    type="email"
                    defaultValue="admin@example.com"
                    className="mt-2"
                  />
                </div>

                <Button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Save Notification Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Settings */}
          <TabsContent value="data" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>
                  Configure data retention and storage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="retention">Data Retention Period (Days)</Label>
                  <Input
                    id="retention"
                    type="number"
                    defaultValue="90"
                    className="mt-2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Statistics older than this will be archived
                  </p>
                </div>

                <div>
                  <Label htmlFor="collection-interval">
                    Collection Interval (Seconds)
                  </Label>
                  <Input
                    id="collection-interval"
                    type="number"
                    defaultValue="60"
                    className="mt-2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    How often agents collect statistics
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Enable Data Compression
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Compress statistics for storage efficiency
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">
                      Enable Backups
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Automatically backup project data
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="space-y-2">
                  <p className="font-medium text-slate-900">Danger Zone</p>
                  <Button
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Delete All Project Data
                  </Button>
                </div>

                <Button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Save Data Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SingleProjectLayout>
  );
}
