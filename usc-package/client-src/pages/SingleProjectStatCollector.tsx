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
import { Textarea } from "@/components/ui/textarea";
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
  Download,
  Trash2,
  Eye,
  Zap,
  Clock,
  Settings,
  Brain,
  FileJson,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

// Dummy data
const DUMP_TYPES = [
  { id: "heap", name: "Heap Dump", description: "Memory heap snapshot" },
  { id: "thread", name: "Thread Dump", description: "Thread state snapshot" },
  { id: "gc", name: "GC Dump", description: "Garbage collection stats" },
  { id: "jstat", name: "JVM Stats", description: "JVM performance metrics" },
];

const STAT_TYPES = [
  { id: "heap_usage", name: "Heap Usage", category: "Memory" },
  { id: "heap_committed", name: "Heap Committed", category: "Memory" },
  { id: "non_heap_usage", name: "Non-Heap Usage", category: "Memory" },
  { id: "thread_count", name: "Thread Count", category: "Threads" },
  { id: "peak_thread_count", name: "Peak Thread Count", category: "Threads" },
  { id: "gc_count", name: "GC Count", category: "GC" },
  { id: "gc_time", name: "GC Time", category: "GC" },
  { id: "cpu_usage", name: "CPU Usage", category: "CPU" },
  { id: "system_load", name: "System Load", category: "CPU" },
];

const DUMMY_DUMPS = [
  {
    id: 1,
    name: "Heap Dump - 2025-12-22 10:30",
    type: "heap",
    agent: "Production Server 1",
    timestamp: new Date(Date.now() - 3600000),
    size: "245 MB",
    status: "completed",
    analyzed: true,
  },
  {
    id: 2,
    name: "Thread Dump - 2025-12-22 09:15",
    type: "thread",
    agent: "Production Server 1",
    timestamp: new Date(Date.now() - 7200000),
    size: "12 MB",
    status: "completed",
    analyzed: true,
  },
  {
    id: 3,
    name: "JVM Stats - 2025-12-22 08:00",
    type: "jstat",
    agent: "API Service",
    timestamp: new Date(Date.now() - 10800000),
    size: "5 MB",
    status: "completed",
    analyzed: false,
  },
  {
    id: 4,
    name: "GC Dump - 2025-12-21 15:45",
    type: "gc",
    agent: "Production Server 2",
    timestamp: new Date(Date.now() - 86400000),
    size: "8 MB",
    status: "completed",
    analyzed: true,
  },
];

const DUMMY_ANALYSIS = [
  {
    id: 1,
    dumpId: 1,
    timestamp: new Date(Date.now() - 1800000),
    findings: "High memory usage detected. 87% heap utilization.",
    recommendations: "Consider increasing heap size or optimizing memory usage",
    severity: "high",
  },
  {
    id: 2,
    dumpId: 2,
    timestamp: new Date(Date.now() - 5400000),
    findings: "Excessive thread creation detected. 450 active threads.",
    recommendations: "Review thread pool configuration",
    severity: "medium",
  },
];

export default function SingleProjectStatCollector() {
  const [activeTab, setActiveTab] = useState("take-dump");
  const [dumps, setDumps] = useState(DUMMY_DUMPS);
  const [analyses, setAnalyses] = useState(DUMMY_ANALYSIS);
  const [isTakeDumpOpen, setIsTakeDumpOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [selectedDump, setSelectedDump] = useState<number | null>(null);
  const [selectedStatTypes, setSelectedStatTypes] = useState<string[]>([]);

  const [dumpForm, setDumpForm] = useState({
    agent: "",
    dumpType: "heap",
    statTypes: [] as string[],
  });

  const [analysisForm, setAnalysisForm] = useState({
    dumpId: "",
    analysisType: "manual",
    customConfig: "",
  });

  const handleTakeDump = () => {
    if (!dumpForm.agent) {
      toast.error("Please select an agent");
      return;
    }

    const newDump = {
      id: Math.max(...dumps.map((d) => d.id), 0) + 1,
      name: `${DUMP_TYPES.find((t) => t.id === dumpForm.dumpType)?.name} - ${new Date().toLocaleString()}`,
      type: dumpForm.dumpType,
      agent: dumpForm.agent,
      timestamp: new Date(),
      size: `${Math.random() * 200 + 50} MB`,
      status: "completed",
      analyzed: false,
    };

    setDumps([newDump, ...dumps]);
    toast.success("Dump taken successfully");
    setDumpForm({ agent: "", dumpType: "heap", statTypes: [] });
    setIsTakeDumpOpen(false);
  };

  const handleDeleteDump = (id: number) => {
    setDumps(dumps.filter((d) => d.id !== id));
    toast.success("Dump deleted");
  };

  const handleAnalyzeDump = (dumpId: number) => {
    setSelectedDump(dumpId);
    setIsAnalysisOpen(true);
  };

  const handleRunAnalysis = () => {
    if (!analysisForm.dumpId) {
      toast.error("Please select a dump");
      return;
    }

    const newAnalysis = {
      id: Math.max(...analyses.map((a) => a.id), 0) + 1,
      dumpId: parseInt(analysisForm.dumpId),
      timestamp: new Date(),
      findings:
        analysisForm.analysisType === "ai"
          ? "AI Analysis: Detected memory leak pattern. Heap growth rate is 5MB/hour."
          : "Manual Analysis: Custom configuration applied. Review findings in detail.",
      recommendations:
        analysisForm.analysisType === "ai"
          ? "Implement object pooling and review listener cleanup"
          : "Apply custom analysis rules",
      severity: "high",
    };

    setAnalyses([newAnalysis, ...analyses]);
    setDumps(
      dumps.map((d) =>
        d.id === parseInt(analysisForm.dumpId) ? { ...d, analyzed: true } : d
      )
    );
    toast.success(
      `${analysisForm.analysisType === "ai" ? "AI" : "Manual"} analysis completed`
    );
    setAnalysisForm({ dumpId: "", analysisType: "manual", customConfig: "" });
    setIsAnalysisOpen(false);
  };

  const handleDownloadDump = (name: string) => {
    toast.success(`Downloading ${name}...`);
  };

  const getDumpTypeName = (typeId: string) => {
    return DUMP_TYPES.find((t) => t.id === typeId)?.name || typeId;
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Stat Collector</h1>
            <p className="text-slate-600 mt-2">
              Manage dumps, analyze statistics, and get AI-powered insights
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="take-dump" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Take Dump
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Analysis
            </TabsTrigger>
            <TabsTrigger value="ai-insights" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AI Insights
            </TabsTrigger>
          </TabsList>

          {/* Take Dump Tab */}
          <TabsContent value="take-dump" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Take New Dump</CardTitle>
                <CardDescription>
                  Capture statistics from your agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={isTakeDumpOpen} onOpenChange={setIsTakeDumpOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 mb-6">
                      <Plus className="h-4 w-4 mr-2" />
                      Take Dump
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Take New Dump</DialogTitle>
                      <DialogDescription>
                        Select agent, dump type, and statistics to collect
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                      {/* Agent Selection */}
                      <div>
                        <Label htmlFor="agent">Select Agent</Label>
                        <Select
                          value={dumpForm.agent}
                          onValueChange={(value) =>
                            setDumpForm({ ...dumpForm, agent: value })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Choose an agent" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Production Server 1">
                              Production Server 1 (Java)
                            </SelectItem>
                            <SelectItem value="Production Server 2">
                              Production Server 2 (Linux)
                            </SelectItem>
                            <SelectItem value="API Service">
                              API Service (Python)
                            </SelectItem>
                            <SelectItem value="Cache Server">
                              Cache Server (Linux)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Dump Type Selection */}
                      <div>
                        <Label htmlFor="dump-type">Dump Type</Label>
                        <Select
                          value={dumpForm.dumpType}
                          onValueChange={(value) =>
                            setDumpForm({ ...dumpForm, dumpType: value })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {DUMP_TYPES.map((type) => (
                              <SelectItem key={type.id} value={type.id}>
                                <div>
                                  <p className="font-medium">{type.name}</p>
                                  <p className="text-xs text-slate-500">
                                    {type.description}
                                  </p>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Stat Types Selection */}
                      <div>
                        <Label className="mb-3 block">Statistics Types</Label>
                        <div className="space-y-3 max-h-64 overflow-y-auto border rounded-lg p-4">
                          {STAT_TYPES.map((stat) => (
                            <div
                              key={stat.id}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                id={stat.id}
                                checked={dumpForm.statTypes.includes(stat.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setDumpForm({
                                      ...dumpForm,
                                      statTypes: [
                                        ...dumpForm.statTypes,
                                        stat.id,
                                      ],
                                    });
                                  } else {
                                    setDumpForm({
                                      ...dumpForm,
                                      statTypes: dumpForm.statTypes.filter(
                                        (s) => s !== stat.id
                                      ),
                                    });
                                  }
                                }}
                              />
                              <label
                                htmlFor={stat.id}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                              >
                                <div>
                                  <p>{stat.name}</p>
                                  <p className="text-xs text-slate-500">
                                    {stat.category}
                                  </p>
                                </div>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => setIsTakeDumpOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleTakeDump}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Take Dump
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Total Dumps</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">{dumps.length}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Analyzed</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">
                        {dumps.filter((d) => d.analyzed).length}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Total Size</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">
                        {(
                          dumps.reduce(
                            (sum, d) => sum + parseFloat(d.size),
                            0
                          ) / 1024
                        ).toFixed(1)}{" "}
                        GB
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Dump Taking History</CardTitle>
                <CardDescription>
                  All dumps taken from your agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Agent</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Analyzed</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dumps.map((dump) => (
                        <TableRow key={dump.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <FileJson className="h-4 w-4 text-blue-600" />
                              {dump.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {getDumpTypeName(dump.type)}
                          </TableCell>
                          <TableCell className="text-sm">{dump.agent}</TableCell>
                          <TableCell className="text-sm">
                            {dump.timestamp.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm">{dump.size}</TableCell>
                          <TableCell>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {dump.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            {dump.analyzed ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-slate-400" />
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleDownloadDump(dump.name)
                                }
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleAnalyzeDump(dump.id)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteDump(dump.id)}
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

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Manual Dump Analysis</CardTitle>
                <CardDescription>
                  Configure and run custom analysis on dumps
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 mb-6">
                      <Plus className="h-4 w-4 mr-2" />
                      New Analysis
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Manual Analysis Configuration</DialogTitle>
                      <DialogDescription>
                        Configure analysis parameters for selected dump
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                      {/* Dump Selection */}
                      <div>
                        <Label htmlFor="analysis-dump">Select Dump</Label>
                        <Select
                          value={analysisForm.dumpId}
                          onValueChange={(value) =>
                            setAnalysisForm({
                              ...analysisForm,
                              dumpId: value,
                            })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Choose a dump" />
                          </SelectTrigger>
                          <SelectContent>
                            {dumps.map((dump) => (
                              <SelectItem
                                key={dump.id}
                                value={dump.id.toString()}
                              >
                                {dump.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Analysis Type */}
                      <div>
                        <Label htmlFor="analysis-type">Analysis Type</Label>
                        <Select
                          value={analysisForm.analysisType}
                          onValueChange={(value) =>
                            setAnalysisForm({
                              ...analysisForm,
                              analysisType: value,
                            })
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="manual">Manual Analysis</SelectItem>
                            <SelectItem value="ai">AI Analysis</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Custom Config */}
                      {analysisForm.analysisType === "manual" && (
                        <div>
                          <Label htmlFor="custom-config">
                            Custom Configuration
                          </Label>
                          <Textarea
                            id="custom-config"
                            placeholder="Enter custom analysis rules in JSON format"
                            value={analysisForm.customConfig}
                            onChange={(e) =>
                              setAnalysisForm({
                                ...analysisForm,
                                customConfig: e.target.value,
                              })
                            }
                            rows={6}
                            className="mt-2 font-mono text-sm"
                          />
                        </div>
                      )}

                      {analysisForm.analysisType === "ai" && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-sm text-blue-900">
                            <strong>AI Analysis</strong> will automatically detect
                            patterns, anomalies, and provide intelligent
                            recommendations based on the dump data.
                          </p>
                        </div>
                      )}

                      <div className="flex gap-3 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => setIsAnalysisOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleRunAnalysis}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Run Analysis
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Analysis Results */}
                <div className="space-y-4 mt-8">
                  {analyses.map((analysis) => {
                    const dump = dumps.find((d) => d.id === analysis.dumpId);
                    return (
                      <Card key={analysis.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">
                                {dump?.name}
                              </CardTitle>
                              <CardDescription>
                                {analysis.timestamp.toLocaleString()}
                              </CardDescription>
                            </div>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                analysis.severity === "high"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {analysis.severity}
                            </span>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              Findings
                            </p>
                            <p className="text-sm text-slate-600 mt-1">
                              {analysis.findings}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              Recommendations
                            </p>
                            <p className="text-sm text-slate-600 mt-1">
                              {analysis.recommendations}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="ai-insights" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>AI-Powered Analysis</CardTitle>
                <CardDescription>
                  Intelligent insights and recommendations from your dumps
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyses
                    .filter((a) => a.severity === "high")
                    .map((analysis) => {
                      const dump = dumps.find((d) => d.id === analysis.dumpId);
                      return (
                        <Card
                          key={analysis.id}
                          className="border-red-200 bg-red-50"
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                <AlertCircle className="h-5 w-5 text-red-600 mt-1 flex-shrink-0" />
                                <div>
                                  <CardTitle className="text-base text-red-900">
                                    {dump?.name}
                                  </CardTitle>
                                  <CardDescription className="text-red-700">
                                    {analysis.timestamp.toLocaleString()}
                                  </CardDescription>
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div>
                              <p className="text-sm font-semibold text-red-900">
                                🔍 Analysis
                              </p>
                              <p className="text-sm text-red-800 mt-2">
                                {analysis.findings}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-red-900">
                                💡 Recommendations
                              </p>
                              <p className="text-sm text-red-800 mt-2">
                                {analysis.recommendations}
                              </p>
                            </div>
                            <Button
                              variant="outline"
                              className="border-red-300 text-red-700 hover:bg-red-100 mt-4"
                            >
                              View Detailed Report
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}

                  {analyses.length === 0 && (
                    <div className="text-center py-12">
                      <Brain className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-600">
                        No AI analysis results yet. Run an analysis to get
                        insights.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SingleProjectLayout>
  );
}
