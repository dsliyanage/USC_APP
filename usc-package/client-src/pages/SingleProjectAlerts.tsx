import { useState } from "react";
import SingleProjectLayout from "@/components/SingleProjectLayout";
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
  AlertCircle,
  Bell,
  CheckCircle,
  Plus,
  Trash2,
  Edit2,
  Clock,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

// Dummy data
const DUMMY_THRESHOLDS = [
  {
    id: 1,
    projectId: 1,
    agentId: 1,
    metricName: "heap_usage",
    operator: ">",
    value: 1800,
    severity: "high",
    enabled: true,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 2,
    projectId: 1,
    agentId: 1,
    metricName: "thread_count",
    operator: ">",
    value: 200,
    severity: "medium",
    enabled: true,
    createdAt: new Date(Date.now() - 172800000),
  },
  {
    id: 3,
    projectId: 1,
    metricName: "gc_time",
    operator: ">",
    value: 1500,
    severity: "high",
    enabled: true,
    createdAt: new Date(Date.now() - 259200000),
  },
];

const DUMMY_ALERTS = [
  {
    id: 1,
    projectId: 1,
    agentId: 1,
    thresholdId: 1,
    metricName: "heap_usage",
    metricValue: 1850,
    severity: "high",
    message: "heap_usage > 1800 (current: 1850)",
    acknowledged: false,
    createdAt: new Date(Date.now() - 300000),
  },
  {
    id: 2,
    projectId: 1,
    agentId: 1,
    thresholdId: 2,
    metricName: "thread_count",
    metricValue: 215,
    severity: "medium",
    message: "thread_count > 200 (current: 215)",
    acknowledged: false,
    createdAt: new Date(Date.now() - 600000),
  },
  {
    id: 3,
    projectId: 1,
    thresholdId: 3,
    metricName: "gc_time",
    metricValue: 1650,
    severity: "high",
    message: "gc_time > 1500 (current: 1650)",
    acknowledged: true,
    createdAt: new Date(Date.now() - 3600000),
  },
];

export default function SingleProjectAlerts() {
  const [activeTab, setActiveTab] = useState("alerts");
  const [thresholds, setThresholds] = useState(DUMMY_THRESHOLDS);
  const [alerts, setAlerts] = useState(DUMMY_ALERTS);
  const [isThresholdDialogOpen, setIsThresholdDialogOpen] = useState(false);
  const [editingThreshold, setEditingThreshold] = useState<(typeof DUMMY_THRESHOLDS)[0] | null>(
    null
  );

  const [thresholdForm, setThresholdForm] = useState({
    metricName: "",
    operator: ">",
    value: "",
    severity: "medium",
    enabled: true,
  });

  const stats = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === "critical").length,
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => a.severity === "low").length,
    acknowledged: alerts.filter((a) => a.acknowledged).length,
    unacknowledged: alerts.filter((a) => !a.acknowledged).length,
  };

  const handleAddThreshold = () => {
    if (!thresholdForm.metricName || !thresholdForm.value) {
      toast.error("Please fill in all fields");
      return;
    }

    const newThreshold = {
      id: Math.max(...thresholds.map((t) => t.id), 0) + 1,
      projectId: 1,
      metricName: thresholdForm.metricName,
      operator: thresholdForm.operator as ">",
      value: parseInt(thresholdForm.value),
      severity: thresholdForm.severity as "low" | "medium" | "high" | "critical",
      enabled: thresholdForm.enabled,
      createdAt: new Date(),
    };

    setThresholds([newThreshold, ...thresholds]);
    toast.success("Threshold created");
    setThresholdForm({ metricName: "", operator: ">", value: "", severity: "medium", enabled: true });
    setIsThresholdDialogOpen(false);
  };

  const handleDeleteThreshold = (id: number) => {
    setThresholds(thresholds.filter((t) => t.id !== id));
    toast.success("Threshold deleted");
  };

  const handleAcknowledgeAlert = (id: number) => {
    setAlerts(
      alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true } : a
      )
    );
    toast.success("Alert acknowledged");
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-300";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
      case "high":
        return <AlertCircle className="h-4 w-4" />;
      case "medium":
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Alerts & Thresholds</h1>
          <p className="text-slate-600 mt-2">
            Configure alert thresholds and manage active alerts
          </p>
        </div>

        {/* Alert Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Total Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Unacknowledged</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">{stats.unacknowledged}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">High Severity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-600">{stats.high}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Acknowledged</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">{stats.acknowledged}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Active Alerts
            </TabsTrigger>
            <TabsTrigger value="thresholds" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Thresholds
            </TabsTrigger>
          </TabsList>

          {/* Active Alerts Tab */}
          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Alerts</CardTitle>
                <CardDescription>
                  Alerts triggered by metric thresholds
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getSeverityIcon(alert.severity)}
                          <div>
                            <p className="font-semibold">{alert.message}</p>
                            <p className="text-sm opacity-75 mt-1">
                              {alert.createdAt.toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {alert.acknowledged ? (
                            <span className="text-xs font-semibold px-2 py-1 bg-white/30 rounded">
                              Acknowledged
                            </span>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAcknowledgeAlert(alert.id || 0)}
                              className="text-xs"
                            >
                              Acknowledge
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {alerts.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-300 mx-auto mb-4" />
                    <p className="text-slate-600">No active alerts</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Thresholds Tab */}
          <TabsContent value="thresholds" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Alert Thresholds</CardTitle>
                <CardDescription>
                  Configure metric thresholds to trigger alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={isThresholdDialogOpen} onOpenChange={setIsThresholdDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 mb-6">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Threshold
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Create Alert Threshold</DialogTitle>
                      <DialogDescription>
                        Set a threshold to automatically trigger alerts
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="metric">Metric Name</Label>
                        <Select
                          value={thresholdForm.metricName}
                          onValueChange={(value) =>
                            setThresholdForm({ ...thresholdForm, metricName: value })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select metric" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="heap_usage">Heap Usage (MB)</SelectItem>
                            <SelectItem value="thread_count">Thread Count</SelectItem>
                            <SelectItem value="gc_time">GC Time (ms)</SelectItem>
                            <SelectItem value="gc_count">GC Count</SelectItem>
                            <SelectItem value="cpu_usage">CPU Usage (%)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="operator">Operator</Label>
                          <Select
                            value={thresholdForm.operator}
                            onValueChange={(value) =>
                              setThresholdForm({ ...thresholdForm, operator: value })
                            }
                          >
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value=">">Greater Than (&gt;)</SelectItem>
                              <SelectItem value="<">Less Than (&lt;)</SelectItem>
                              <SelectItem value=">=">Greater or Equal (&gt;=)</SelectItem>
                              <SelectItem value="<=">Less or Equal (&lt;=)</SelectItem>
                              <SelectItem value="==">Equal (==)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="value">Value</Label>
                          <Input
                            id="value"
                            type="number"
                            placeholder="e.g., 1800"
                            value={thresholdForm.value}
                            onChange={(e) =>
                              setThresholdForm({ ...thresholdForm, value: e.target.value })
                            }
                            className="mt-2"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="severity">Severity</Label>
                        <Select
                          value={thresholdForm.severity}
                          onValueChange={(value) =>
                            setThresholdForm({ ...thresholdForm, severity: value })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => setIsThresholdDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleAddThreshold}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Create Threshold
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Metric</TableHead>
                        <TableHead>Condition</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {thresholds.map((threshold) => (
                        <TableRow key={threshold.id}>
                          <TableCell className="font-medium">{threshold.metricName}</TableCell>
                          <TableCell className="font-mono text-sm">
                            {threshold.operator} {threshold.value}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                threshold.severity === "high"
                                  ? "bg-orange-100 text-orange-800"
                                  : threshold.severity === "medium"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {threshold.severity}
                            </span>
                          </TableCell>
                          <TableCell>
                            {threshold.enabled ? (
                              <span className="text-green-600 text-sm font-medium">Enabled</span>
                            ) : (
                              <span className="text-slate-400 text-sm font-medium">Disabled</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">
                            {threshold.createdAt.toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteThreshold(threshold.id)}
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
        </Tabs>
      </div>
    </SingleProjectLayout>
  );
}
