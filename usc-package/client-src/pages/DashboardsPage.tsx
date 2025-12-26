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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Plus, Grid3x3, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

// Dummy dashboard data
const DUMMY_DASHBOARDS = [
  {
    id: 1,
    name: "Production Overview",
    description: "Real-time monitoring of production systems",
    project: "Production Monitoring",
    createdAt: new Date(Date.now() - 2592000000),
    widgets: 6,
  },
  {
    id: 2,
    name: "Performance Metrics",
    description: "Application performance and resource utilization",
    project: "Production Monitoring",
    createdAt: new Date(Date.now() - 1728000000),
    widgets: 8,
  },
  {
    id: 3,
    name: "Infrastructure Health",
    description: "Server and infrastructure status",
    project: "Infrastructure",
    createdAt: new Date(Date.now() - 864000000),
    widgets: 5,
  },
  {
    id: 4,
    name: "Development Environment",
    description: "Dev environment metrics and logs",
    project: "Development",
    createdAt: new Date(Date.now() - 432000000),
    widgets: 4,
  },
];

// Sample chart data
const chartData = [
  { time: "00:00", cpu: 45, memory: 52, disk: 38 },
  { time: "04:00", cpu: 52, memory: 58, disk: 42 },
  { time: "08:00", cpu: 48, memory: 55, disk: 40 },
  { time: "12:00", cpu: 61, memory: 65, disk: 48 },
  { time: "16:00", cpu: 55, memory: 60, disk: 45 },
  { time: "20:00", cpu: 67, memory: 72, disk: 52 },
  { time: "24:00", cpu: 58, memory: 62, disk: 46 },
];

export default function DashboardsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState<number | null>(null);
  const [dashboards, setDashboards] = useState(DUMMY_DASHBOARDS);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    project: "Production Monitoring",
  });

  const handleCreateDashboard = () => {
    if (!formData.name.trim()) {
      toast.error("Dashboard name is required");
      return;
    }

    const newDashboard = {
      id: Math.max(...dashboards.map((d) => d.id), 0) + 1,
      ...formData,
      createdAt: new Date(),
      widgets: 0,
    };

    setDashboards([...dashboards, newDashboard]);
    toast.success("Dashboard created successfully");
    setFormData({ name: "", description: "", project: "Production Monitoring" });
    setIsDialogOpen(false);
  };

  const handleDeleteDashboard = (id: number) => {
    setDashboards(dashboards.filter((d) => d.id !== id));
    toast.success("Dashboard deleted");
  };

  const handleViewDashboard = (id: number) => {
    setSelectedDashboard(id);
  };

  if (selectedDashboard) {
    const dashboard = dashboards.find((d) => d.id === selectedDashboard);
    return (
      <DashboardLayout>
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{dashboard?.name}</h1>
              <p className="text-slate-600 mt-2">{dashboard?.description}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedDashboard(null)}
            >
              Back to Dashboards
            </Button>
          </div>

          {/* Sample Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>CPU & Memory Usage</CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="cpu" stroke="#3b82f6" />
                    <Line type="monotone" dataKey="memory" stroke="#ef4444" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Disk Usage</CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="disk" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg CPU</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">54.3%</div>
                <p className="text-xs text-slate-500">Last 24 hours</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg Memory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">61.4%</div>
                <p className="text-xs text-slate-500">Last 24 hours</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg Disk</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">45.3%</div>
                <p className="text-xs text-slate-500">Last 24 hours</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Uptime</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">99.9%</div>
                <p className="text-xs text-slate-500">Last 30 days</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboards</h1>
            <p className="text-slate-600 mt-2">Create and manage custom monitoring dashboards</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Dashboard
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Dashboard</DialogTitle>
                <DialogDescription>
                  Create a custom dashboard to visualize your metrics.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dash-name">Dashboard Name</Label>
                  <Input
                    id="dash-name"
                    placeholder="e.g., Production Overview"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="dash-description">Description</Label>
                  <Textarea
                    id="dash-description"
                    placeholder="Describe the purpose of this dashboard..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="dash-project">Project</Label>
                  <Select
                    value={formData.project}
                    onValueChange={(value) =>
                      setFormData({ ...formData, project: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Production Monitoring">
                        Production Monitoring
                      </SelectItem>
                      <SelectItem value="Development">Development</SelectItem>
                      <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateDashboard}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Create
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Dashboards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboards.map((dashboard) => (
            <Card
              key={dashboard.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Grid3x3 className="h-5 w-5 text-blue-600" />
                      <CardTitle>{dashboard.name}</CardTitle>
                    </div>
                    <CardDescription className="mt-2">
                      {dashboard.description}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-slate-600 hover:text-slate-900"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteDashboard(dashboard.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Project:</span>
                    <span className="font-medium">{dashboard.project}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Widgets:</span>
                    <span className="font-medium">{dashboard.widgets}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Created:</span>
                    <span className="font-medium">
                      {dashboard.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    onClick={() => handleViewDashboard(dashboard.id)}
                  >
                    View Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
