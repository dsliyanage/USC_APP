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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Clock,
  Plus,
  Edit2,
  Trash2,
  Play,
  Download,
  Mail,
  Calendar,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

const REPORT_TEMPLATES = [
  { id: 1, name: "Daily Summary", description: "Daily overview of metrics" },
  { id: 2, name: "Weekly Performance", description: "Weekly analysis report" },
  { id: 3, name: "Monthly Trends", description: "Monthly trend analysis" },
  { id: 4, name: "Custom Report", description: "Build your own report" },
];

const REPORT_FORMATS = [
  { value: "pdf", label: "PDF" },
  { value: "html", label: "HTML" },
  { value: "json", label: "JSON" },
  { value: "csv", label: "CSV" },
];

const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

const METRICS = [
  { id: "heap_usage", label: "Heap Usage" },
  { id: "thread_count", label: "Thread Count" },
  { id: "gc_time", label: "GC Time" },
  { id: "cpu_usage", label: "CPU Usage" },
  { id: "memory_usage", label: "Memory Usage" },
  { id: "disk_usage", label: "Disk Usage" },
];

interface ScheduledReport {
  id: number;
  name: string;
  templateId: number;
  frequency: string;
  reportFormat: string;
  recipients: string[];
  nextRun: Date;
  lastRun: Date;
  enabled: boolean;
  status: "active" | "paused" | "failed";
}

const DUMMY_REPORTS: ScheduledReport[] = [
  {
    id: 1,
    name: "Daily Summary Report",
    templateId: 1,
    frequency: "daily",
    reportFormat: "pdf",
    recipients: ["admin@example.com", "team@example.com"],
    nextRun: new Date(Date.now() + 86400000),
    lastRun: new Date(Date.now() - 86400000),
    enabled: true,
    status: "active",
  },
  {
    id: 2,
    name: "Weekly Performance Analysis",
    templateId: 2,
    frequency: "weekly",
    reportFormat: "html",
    recipients: ["manager@example.com"],
    nextRun: new Date(Date.now() + 604800000),
    lastRun: new Date(Date.now() - 604800000),
    enabled: true,
    status: "active",
  },
  {
    id: 3,
    name: "Monthly Trends Report",
    templateId: 3,
    frequency: "monthly",
    reportFormat: "pdf",
    recipients: ["director@example.com"],
    nextRun: new Date(Date.now() + 2592000000),
    lastRun: new Date(Date.now() - 2592000000),
    enabled: false,
    status: "paused",
  },
];

export default function SingleProjectScheduledReports() {
  const [reports, setReports] = useState<ScheduledReport[]>(DUMMY_REPORTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    templateId: "1",
    frequency: "daily",
    reportFormat: "pdf",
    recipients: "",
    metrics: [] as string[],
    includeCharts: true,
    includeAlerts: true,
  });

  const handleAddReport = () => {
    setEditingId(null);
    setFormData({
      name: "",
      templateId: "1",
      frequency: "daily",
      reportFormat: "pdf",
      recipients: "",
      metrics: [],
      includeCharts: true,
      includeAlerts: true,
    });
    setIsDialogOpen(true);
  };

  const handleEditReport = (report: ScheduledReport) => {
    setEditingId(report.id);
    setFormData({
      name: report.name,
      templateId: report.templateId.toString(),
      frequency: report.frequency,
      reportFormat: report.reportFormat,
      recipients: report.recipients.join(", "),
      metrics: [],
      includeCharts: true,
      includeAlerts: true,
    });
    setIsDialogOpen(true);
  };

  const handleSaveReport = () => {
    if (!formData.name || !formData.recipients) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (editingId) {
      setReports(
        reports.map((r) =>
          r.id === editingId
            ? {
                ...r,
                name: formData.name,
                templateId: parseInt(formData.templateId),
                frequency: formData.frequency,
                reportFormat: formData.reportFormat,
                recipients: formData.recipients.split(",").map((r) => r.trim()),
              }
            : r
        )
      );
      toast.success("Report updated successfully");
    } else {
      const newReport: ScheduledReport = {
        id: Math.max(...reports.map((r) => r.id), 0) + 1,
        name: formData.name,
        templateId: parseInt(formData.templateId),
        frequency: formData.frequency,
        reportFormat: formData.reportFormat,
        recipients: formData.recipients.split(",").map((r) => r.trim()),
        nextRun: new Date(),
        lastRun: new Date(),
        enabled: true,
        status: "active",
      };
      setReports([...reports, newReport]);
      toast.success("Report created successfully");
    }
    setIsDialogOpen(false);
  };

  const handleDeleteReport = (id: number) => {
    setReports(reports.filter((r) => r.id !== id));
    toast.success("Report deleted");
  };

  const handleToggleReport = (id: number) => {
    setReports(
      reports.map((r) =>
        r.id === id
          ? {
              ...r,
              enabled: !r.enabled,
              status: !r.enabled ? "active" : "paused",
            }
          : r
      )
    );
  };

  const handleTriggerReport = (id: number) => {
    toast.success("Report generation started");
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Scheduled Reports</h1>
            <p className="text-slate-600 mt-2">
              Automate report generation and delivery to your team
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleAddReport} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                New Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Edit Scheduled Report" : "Create Scheduled Report"}
                </DialogTitle>
                <DialogDescription>
                  Set up automatic report generation and delivery
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Report Name */}
                <div>
                  <Label htmlFor="name">Report Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Daily Summary Report"
                  />
                </div>

                {/* Template Selection */}
                <div>
                  <Label htmlFor="template">Report Template *</Label>
                  <Select value={formData.templateId} onValueChange={(value) => setFormData({ ...formData, templateId: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_TEMPLATES.map((t) => (
                        <SelectItem key={t.id} value={t.id.toString()}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Frequency */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="frequency">Frequency *</Label>
                    <Select value={formData.frequency} onValueChange={(value) => setFormData({ ...formData, frequency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCIES.map((f) => (
                          <SelectItem key={f.value} value={f.value}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="format">Report Format *</Label>
                    <Select value={formData.reportFormat} onValueChange={(value) => setFormData({ ...formData, reportFormat: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REPORT_FORMATS.map((f) => (
                          <SelectItem key={f.value} value={f.value}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Recipients */}
                <div>
                  <Label htmlFor="recipients">Recipients (comma-separated) *</Label>
                  <Input
                    id="recipients"
                    value={formData.recipients}
                    onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                    placeholder="admin@example.com, team@example.com"
                  />
                </div>

                {/* Metrics Selection */}
                <div>
                  <Label>Metrics to Include</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {METRICS.map((metric) => (
                      <div key={metric.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={metric.id}
                          checked={formData.metrics.includes(metric.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData({
                                ...formData,
                                metrics: [...formData.metrics, metric.id],
                              });
                            } else {
                              setFormData({
                                ...formData,
                                metrics: formData.metrics.filter((m) => m !== metric.id),
                              });
                            }
                          }}
                        />
                        <Label htmlFor={metric.id} className="text-sm cursor-pointer">
                          {metric.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="charts"
                      checked={formData.includeCharts}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, includeCharts: checked as boolean })
                      }
                    />
                    <Label htmlFor="charts" className="text-sm cursor-pointer">
                      Include Charts
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="alerts"
                      checked={formData.includeAlerts}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, includeAlerts: checked as boolean })
                      }
                    />
                    <Label htmlFor="alerts" className="text-sm cursor-pointer">
                      Include Alerts
                    </Label>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 justify-end pt-4">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveReport}>
                    {editingId ? "Update Report" : "Create Report"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Active Schedules</CardTitle>
            <CardDescription>
              {reports.length} report{reports.length !== 1 ? "s" : ""} configured
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reports.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No scheduled reports yet</p>
                <Button onClick={handleAddReport} variant="outline" className="mt-4">
                  Create your first report
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{report.name}</p>
                          <p className="text-xs text-slate-500">{report.reportFormat.toUpperCase()}</p>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{report.frequency}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Mail className="h-4 w-4 text-slate-400" />
                          <span className="text-sm">{report.recipients.length} recipient{report.recipients.length !== 1 ? "s" : ""}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          {report.nextRun.toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {report.status === "active" ? (
                            <div className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-xs">Active</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-slate-500">
                              <AlertCircle className="h-4 w-4" />
                              <span className="text-xs">Paused</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleTriggerReport(report.id)}
                            title="Generate now"
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditReport(report)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleReport(report.id)}
                          >
                            {report.enabled ? "Pause" : "Resume"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteReport(report.id)}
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
            )}
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Scheduled</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{reports.length}</p>
              <p className="text-xs text-slate-600 mt-1">Reports configured</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {reports.filter((r) => r.enabled).length}
              </p>
              <p className="text-xs text-slate-600 mt-1">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Recipients</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {new Set(reports.flatMap((r) => r.recipients)).size}
              </p>
              <p className="text-xs text-slate-600 mt-1">Unique email addresses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {reports.filter((r) => r.frequency === "daily").length * 30 +
                  reports.filter((r) => r.frequency === "weekly").length * 4 +
                  reports.filter((r) => r.frequency === "monthly").length}
              </p>
              <p className="text-xs text-slate-600 mt-1">Reports to generate</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </SingleProjectLayout>
  );
}
