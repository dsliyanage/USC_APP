import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Users,
  Settings,
  Shield,
  Database,
  Trash2,
  Edit2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

// Dummy user data
const DUMMY_USERS = [
  {
    id: 1,
    name: "Cyber Ghost",
    email: "deshan1998iiyanaage@gmail.com",
    role: "admin",
    status: "active",
    joinedAt: new Date(Date.now() - 2592000000),
  },
  {
    id: 2,
    name: "John Developer",
    email: "john@example.com",
    role: "editor",
    status: "active",
    joinedAt: new Date(Date.now() - 1728000000),
  },
  {
    id: 3,
    name: "Jane Viewer",
    email: "jane@example.com",
    role: "viewer",
    status: "active",
    joinedAt: new Date(Date.now() - 864000000),
  },
  {
    id: 4,
    name: "Bob Monitor",
    email: "bob@example.com",
    role: "editor",
    status: "inactive",
    joinedAt: new Date(Date.now() - 432000000),
  },
];

// Dummy addon data
const DUMMY_ADDONS = [
  {
    id: 1,
    name: "Python Stats Collector",
    version: "1.2.0",
    status: "installed",
    description: "Collect statistics from Python applications",
    author: "StatCollector Team",
  },
  {
    id: 2,
    name: "Kubernetes Integration",
    version: "2.0.1",
    status: "installed",
    description: "Monitor Kubernetes clusters and pods",
    author: "Cloud Team",
  },
  {
    id: 3,
    name: "Prometheus Exporter",
    version: "1.5.0",
    status: "available",
    description: "Export metrics to Prometheus",
    author: "Monitoring Team",
  },
  {
    id: 4,
    name: "Grafana Integration",
    version: "3.1.0",
    status: "available",
    description: "Sync dashboards with Grafana",
    author: "Visualization Team",
  },
];

// Dummy system settings
const SYSTEM_SETTINGS = {
  maxAgents: 100,
  maxProjects: 50,
  retentionDays: 90,
  backupEnabled: true,
  backupFrequency: "daily",
  alertsEnabled: true,
};

export default function Administration() {
  const [users, setUsers] = useState(DUMMY_USERS);
  const [addons, setAddons] = useState(DUMMY_ADDONS);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [settings, setSettings] = useState(SYSTEM_SETTINGS);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "viewer",
  });

  const handleAddUser = () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    const newUser = {
      id: Math.max(...users.map((u) => u.id), 0) + 1,
      ...formData,
      status: "active",
      joinedAt: new Date(),
    };

    setUsers([...users, newUser]);
    toast.success("User added successfully");
    setFormData({ name: "", email: "", role: "viewer" });
    setIsUserDialogOpen(false);
  };

  const handleDeleteUser = (id: number) => {
    if (id === 1) {
      toast.error("Cannot delete the primary admin user");
      return;
    }
    setUsers(users.filter((u) => u.id !== id));
    toast.success("User deleted");
  };

  const handleInstallAddon = (id: number) => {
    setAddons(
      addons.map((a) =>
        a.id === id ? { ...a, status: "installed" } : a
      )
    );
    toast.success("Addon installed successfully");
  };

  const handleUninstallAddon = (id: number) => {
    setAddons(
      addons.map((a) =>
        a.id === id ? { ...a, status: "available" } : a
      )
    );
    toast.success("Addon uninstalled");
  };

  const handleSaveSettings = () => {
    toast.success("Settings saved successfully");
    setIsSettingsDialogOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Administration</h1>
          <p className="text-slate-600 mt-2">System settings and user management</p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="addons" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Addons
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">User Management</h2>
                <p className="text-slate-600 text-sm mt-1">
                  Manage system users and their roles
                </p>
              </div>
              <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>
                      Add a new user to the system with specific role.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="user-name">Full Name</Label>
                      <Input
                        id="user-name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="user-email">Email</Label>
                      <Input
                        id="user-email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="user-role">Role</Label>
                      <Select
                        value={formData.role}
                        onValueChange={(value) =>
                          setFormData({ ...formData, role: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-3 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setIsUserDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddUser}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Add User
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell className="text-sm">{user.email}</TableCell>
                          <TableCell>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {user.role}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {user.status === "active" ? (
                                <>
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <span className="text-sm text-green-600">Active</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="h-4 w-4 text-slate-400" />
                                  <span className="text-sm text-slate-600">Inactive</span>
                                </>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {user.joinedAt.toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Addons Tab */}
          <TabsContent value="addons" className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Extensions & Addons</h2>
              <p className="text-slate-600 text-sm mt-1">
                Extend functionality with additional addons
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addons.map((addon) => (
                <Card key={addon.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{addon.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {addon.description}
                        </CardDescription>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        v{addon.version}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Author:</span>
                        <span className="font-medium">{addon.author}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Status:</span>
                        <span className={`font-medium ${addon.status === "installed" ? "text-green-600" : "text-slate-600"}`}>
                          {addon.status === "installed" ? "Installed" : "Available"}
                        </span>
                      </div>
                      {addon.status === "installed" ? (
                        <Button
                          variant="outline"
                          className="w-full text-red-600 hover:text-red-700"
                          onClick={() => handleUninstallAddon(addon.id)}
                        >
                          Uninstall
                        </Button>
                      ) : (
                        <Button
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleInstallAddon(addon.id)}
                        >
                          Install
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">System Settings</h2>
                <p className="text-slate-600 text-sm mt-1">
                  Configure system-wide settings
                </p>
              </div>
              <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Settings
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>System Settings</DialogTitle>
                    <DialogDescription>
                      Configure system-wide parameters
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="max-agents">Max Agents</Label>
                      <Input
                        id="max-agents"
                        type="number"
                        value={settings.maxAgents}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            maxAgents: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="max-projects">Max Projects</Label>
                      <Input
                        id="max-projects"
                        type="number"
                        value={settings.maxProjects}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            maxProjects: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="retention">Data Retention (Days)</Label>
                      <Input
                        id="retention"
                        type="number"
                        value={settings.retentionDays}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            retentionDays: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="flex gap-3 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setIsSettingsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveSettings}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Save Settings
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Current Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Maximum Agents</span>
                    <span className="font-semibold text-slate-900">
                      {settings.maxAgents}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Maximum Projects</span>
                    <span className="font-semibold text-slate-900">
                      {settings.maxProjects}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Data Retention</span>
                    <span className="font-semibold text-slate-900">
                      {settings.retentionDays} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Backup Enabled</span>
                    <span className={`font-semibold ${settings.backupEnabled ? "text-green-600" : "text-red-600"}`}>
                      {settings.backupEnabled ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Backup Frequency</span>
                    <span className="font-semibold text-slate-900">
                      {settings.backupFrequency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">Alerts Enabled</span>
                    <span className={`font-semibold ${settings.alertsEnabled ? "text-green-600" : "text-red-600"}`}>
                      {settings.alertsEnabled ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Info */}
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">System Version</span>
                    <span className="font-semibold text-slate-900">1.0.0</span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="text-slate-700">Database Status</span>
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="font-semibold text-green-600">Connected</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">Uptime</span>
                    <span className="font-semibold text-slate-900">45 days</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
