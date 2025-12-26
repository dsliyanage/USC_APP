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
import { Plus, FileText, Download, Trash2, Eye, Calendar } from "lucide-react";
import { toast } from "sonner";

const DUMMY_REPORTS = [
  {
    id: 1,
    name: "Weekly Performance Report",
    template: "performance",
    generatedAt: new Date(Date.now() - 86400000),
    status: "completed",
    format: "pdf",
    size: "2.4 MB",
  },
  {
    id: 2,
    name: "System Health Check",
    template: "health",
    generatedAt: new Date(Date.now() - 172800000),
    status: "completed",
    format: "pdf",
    size: "1.8 MB",
  },
  {
    id: 3,
    name: "Memory Analysis",
    template: "analysis",
    generatedAt: new Date(Date.now() - 259200000),
    status: "completed",
    format: "pdf",
    size: "3.1 MB",
  },
];

const TEMPLATES = [
  { id: "performance", name: "Performance Report" },
  { id: "health", name: "Health Check" },
  { id: "analysis", name: "Data Analysis" },
  { id: "capacity", name: "Capacity Planning" },
  { id: "ai-insights", name: "AI Insights" },
];

export default function SingleProjectReports() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [reports, setReports] = useState(DUMMY_REPORTS);
  const [formData, setFormData] = useState({
    name: "",
    template: "performance",
  });

  const handleGenerateReport = () => {
    if (!formData.name.trim()) {
      toast.error("Report name is required");
      return;
    }

    const newReport = {
      id: Math.max(...reports.map((r) => r.id), 0) + 1,
      ...formData,
      generatedAt: new Date(),
      status: "completed" as const,
      format: "pdf",
      size: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
    };

    setReports([newReport, ...reports]);
    toast.success("Report generated successfully");
    setFormData({ name: "", template: "performance" });
    setIsDialogOpen(false);
  };

  const handleDeleteReport = (id: number) => {
    setReports(reports.filter((r) => r.id !== id));
    toast.success("Report deleted");
  };

  const handleDownload = (name: string) => {
    toast.success(`Downloading ${name}...`);
  };

  const getTemplateName = (templateId: string) => {
    return TEMPLATES.find((t) => t.id === templateId)?.name || templateId;
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Reports</h1>
            <p className="text-slate-600 mt-2">
              Generate and manage monitoring reports
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate New Report</DialogTitle>
                <DialogDescription>
                  Create a new report with analysis and insights
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="report-name">Report Name</Label>
                  <Input
                    id="report-name"
                    placeholder="e.g., Weekly Performance Analysis"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="template">Report Template</Label>
                  <Select
                    value={formData.template}
                    onValueChange={(value) =>
                      setFormData({ ...formData, template: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TEMPLATES.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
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
                    onClick={handleGenerateReport}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Generate
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Report Templates */}
        <div>
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Available Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {TEMPLATES.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-base">{template.name}</CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Generated Reports</CardTitle>
            <CardDescription>
              All reports for this project
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>Generated</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          {report.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {getTemplateName(report.template)}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          {report.generatedAt.toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{report.size}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {report.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(report.name)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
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
            </div>
          </CardContent>
        </Card>
      </div>
    </SingleProjectLayout>
  );
}
