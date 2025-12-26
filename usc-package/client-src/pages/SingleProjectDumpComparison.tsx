import { useState } from "react";
import SingleProjectLayout from "@/components/SingleProjectLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { ArrowRight, BarChart3, TrendingDown, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";

// Dummy dump data
const DUMMY_DUMPS = [
  {
    id: 1,
    name: "Heap Dump - 2025-12-22 10:30",
    timestamp: new Date(Date.now() - 3600000),
    heapUsage: 1850,
    heapMax: 2048,
    threadCount: 145,
    gcCount: 234,
    gcTime: 1245,
  },
  {
    id: 2,
    name: "Heap Dump - 2025-12-22 09:15",
    timestamp: new Date(Date.now() - 7200000),
    heapUsage: 1620,
    heapMax: 2048,
    threadCount: 128,
    gcCount: 198,
    gcTime: 1050,
  },
  {
    id: 3,
    name: "Heap Dump - 2025-12-22 08:00",
    timestamp: new Date(Date.now() - 10800000),
    heapUsage: 1450,
    heapMax: 2048,
    threadCount: 115,
    gcCount: 165,
    gcTime: 890,
  },
  {
    id: 4,
    name: "Heap Dump - 2025-12-21 15:45",
    timestamp: new Date(Date.now() - 86400000),
    heapUsage: 1200,
    heapMax: 2048,
    threadCount: 98,
    gcCount: 120,
    gcTime: 650,
  },
];

interface ComparisonMetric {
  name: string;
  dump1Value: number;
  dump2Value: number;
  change: number;
  changePercent: number;
  trend: "up" | "down" | "stable";
  status: "normal" | "warning" | "critical";
}

export default function SingleProjectDumpComparison() {
  const [dump1Id, setDump1Id] = useState<string>("1");
  const [dump2Id, setDump2Id] = useState<string>("2");
  const [comparisonResults, setComparisonResults] = useState<ComparisonMetric[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const dump1 = DUMMY_DUMPS.find((d) => d.id === parseInt(dump1Id));
  const dump2 = DUMMY_DUMPS.find((d) => d.id === parseInt(dump2Id));

  const handleCompare = () => {
    if (!dump1 || !dump2) {
      toast.error("Please select two different dumps");
      return;
    }

    if (dump1Id === dump2Id) {
      toast.error("Please select two different dumps");
      return;
    }

    // Calculate comparisons
    const metrics: ComparisonMetric[] = [
      {
        name: "Heap Usage (MB)",
        dump1Value: dump1.heapUsage,
        dump2Value: dump2.heapUsage,
        change: dump1.heapUsage - dump2.heapUsage,
        changePercent: ((dump1.heapUsage - dump2.heapUsage) / dump2.heapUsage) * 100,
        trend: dump1.heapUsage > dump2.heapUsage ? "up" : "down",
        status:
          dump1.heapUsage > dump1.heapMax * 0.85
            ? "critical"
            : dump1.heapUsage > dump1.heapMax * 0.7
              ? "warning"
              : "normal",
      },
      {
        name: "Thread Count",
        dump1Value: dump1.threadCount,
        dump2Value: dump2.threadCount,
        change: dump1.threadCount - dump2.threadCount,
        changePercent: ((dump1.threadCount - dump2.threadCount) / dump2.threadCount) * 100,
        trend: dump1.threadCount > dump2.threadCount ? "up" : "down",
        status: dump1.threadCount > 200 ? "warning" : "normal",
      },
      {
        name: "GC Count",
        dump1Value: dump1.gcCount,
        dump2Value: dump2.gcCount,
        change: dump1.gcCount - dump2.gcCount,
        changePercent: ((dump1.gcCount - dump2.gcCount) / dump2.gcCount) * 100,
        trend: dump1.gcCount > dump2.gcCount ? "up" : "down",
        status: dump1.gcCount > dump2.gcCount * 1.5 ? "warning" : "normal",
      },
      {
        name: "GC Time (ms)",
        dump1Value: dump1.gcTime,
        dump2Value: dump2.gcTime,
        change: dump1.gcTime - dump2.gcTime,
        changePercent: ((dump1.gcTime - dump2.gcTime) / dump2.gcTime) * 100,
        trend: dump1.gcTime > dump2.gcTime ? "up" : "down",
        status: dump1.gcTime > 1500 ? "warning" : "normal",
      },
    ];

    setComparisonResults(metrics);
    toast.success("Comparison completed");
  };

  const handleAIAnalysis = () => {
    if (!dump1 || !dump2) {
      toast.error("Please select two dumps first");
      return;
    }

    setIsAnalyzing(true);

    // Simulate AI analysis
    setTimeout(() => {
      const analysis = `
## Comparison Analysis: ${dump1.name} vs ${dump2.name}

### Key Findings:
1. **Memory Growth**: Heap usage increased by ${((dump1.heapUsage - dump2.heapUsage) / dump2.heapUsage * 100).toFixed(1)}% (${dump1.heapUsage - dump2.heapUsage}MB)
2. **Thread Escalation**: Thread count increased from ${dump2.threadCount} to ${dump1.threadCount} threads
3. **GC Activity**: Garbage collection frequency increased by ${((dump1.gcCount - dump2.gcCount) / dump2.gcCount * 100).toFixed(1)}%
4. **GC Pause Time**: GC pause duration increased by ${((dump1.gcTime - dump2.gcTime) / dump2.gcTime * 100).toFixed(1)}%

### Trends:
- **Upward Trend**: The system shows consistent memory growth and increased GC activity
- **Performance Impact**: Longer GC pause times indicate potential performance degradation
- **Resource Utilization**: Increasing thread count suggests active workload growth

### Recommendations:
1. **Immediate Actions**:
   - Monitor heap usage closely; consider increasing heap size if growth continues
   - Review thread creation patterns for potential thread leaks
   - Analyze GC logs for full GC events

2. **Medium-term Improvements**:
   - Implement object pooling to reduce allocation pressure
   - Review listener/observer cleanup to prevent memory leaks
   - Consider tuning GC parameters for reduced pause times

3. **Long-term Solutions**:
   - Implement caching strategies to reduce object creation
   - Refactor code to reduce memory footprint
   - Consider microservices architecture to distribute load

### Severity: **HIGH**
The combination of rapid memory growth and increased GC activity suggests a potential memory leak or inefficient resource management.
      `;
      setAiAnalysis(analysis);
      setIsAnalyzing(false);
      toast.success("AI analysis completed");
    }, 2000);
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return <TrendingUp className="h-4 w-4 text-red-600" />;
    if (trend === "down") return <TrendingDown className="h-4 w-4 text-green-600" />;
    return <BarChart3 className="h-4 w-4 text-slate-600" />;
  };

  const getStatusColor = (status: "normal" | "warning" | "critical") => {
    if (status === "critical") return "bg-red-50 border-red-200";
    if (status === "warning") return "bg-yellow-50 border-yellow-200";
    return "bg-green-50 border-green-200";
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dump Comparison</h1>
          <p className="text-slate-600 mt-2">
            Compare multiple dumps to identify trends and performance changes
          </p>
        </div>

        {/* Dump Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Dumps to Compare</CardTitle>
            <CardDescription>
              Choose two dumps to analyze their differences and trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4">
              {/* Dump 1 Selection */}
              <div className="flex-1">
                <label className="text-sm font-medium text-slate-900">First Dump</label>
                <Select value={dump1Id} onValueChange={setDump1Id}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DUMMY_DUMPS.map((dump) => (
                      <SelectItem key={dump.id} value={dump.id.toString()}>
                        {dump.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center mb-2">
                <ArrowRight className="h-5 w-5 text-slate-400" />
              </div>

              {/* Dump 2 Selection */}
              <div className="flex-1">
                <label className="text-sm font-medium text-slate-900">Second Dump</label>
                <Select value={dump2Id} onValueChange={setDump2Id}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DUMMY_DUMPS.map((dump) => (
                      <SelectItem key={dump.id} value={dump.id.toString()}>
                        {dump.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Compare Button */}
              <Button
                onClick={handleCompare}
                className="bg-blue-600 hover:bg-blue-700 mb-2"
              >
                Compare
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Comparison Results */}
        {comparisonResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Comparison Results</CardTitle>
              <CardDescription>
                Metrics comparison between {dump1?.name} and {dump2?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead className="text-right">{dump1?.name}</TableHead>
                      <TableHead className="text-right">{dump2?.name}</TableHead>
                      <TableHead className="text-right">Change</TableHead>
                      <TableHead className="text-center">Trend</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {comparisonResults.map((metric, idx) => (
                      <TableRow key={idx} className={getStatusColor(metric.status)}>
                        <TableCell className="font-medium">{metric.name}</TableCell>
                        <TableCell className="text-right font-mono">
                          {metric.dump1Value.toFixed(0)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {metric.dump2Value.toFixed(0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              metric.change > 0 ? "text-red-600" : "text-green-600"
                            }
                          >
                            {metric.change > 0 ? "+" : ""}
                            {metric.change.toFixed(0)} ({metric.changePercent.toFixed(1)}%)
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          {getTrendIcon(metric.trend)}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              metric.status === "critical"
                                ? "bg-red-100 text-red-800"
                                : metric.status === "warning"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-green-100 text-green-800"
                            }`}
                          >
                            {metric.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* AI Analysis Button */}
              <div className="mt-6">
                <Button
                  onClick={handleAIAnalysis}
                  disabled={isAnalyzing}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isAnalyzing ? "Analyzing..." : "Get AI Analysis"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Analysis Results */}
        {aiAnalysis && (
          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-purple-900">AI Analysis Results</CardTitle>
                  <CardDescription className="text-purple-700">
                    Intelligent insights from dump comparison
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-slate-700">
                {aiAnalysis.split("\n").map((line, idx) => {
                  if (line.startsWith("##")) {
                    return (
                      <h3 key={idx} className="text-lg font-semibold mt-4 mb-2">
                        {line.replace(/^#+\s/, "")}
                      </h3>
                    );
                  }
                  if (line.startsWith("###")) {
                    return (
                      <h4 key={idx} className="text-base font-semibold mt-3 mb-1">
                        {line.replace(/^#+\s/, "")}
                      </h4>
                    );
                  }
                  if (line.startsWith("-")) {
                    return (
                      <li key={idx} className="ml-4 my-1">
                        {line.replace(/^-\s/, "")}
                      </li>
                    );
                  }
                  if (line.startsWith("1.") || line.match(/^\d+\./)) {
                    return (
                      <li key={idx} className="ml-4 my-1 list-decimal">
                        {line.replace(/^\d+\.\s/, "")}
                      </li>
                    );
                  }
                  if (line.trim() === "") {
                    return <div key={idx} className="my-2" />;
                  }
                  return (
                    <p key={idx} className="my-1">
                      {line}
                    </p>
                  );
                })}
              </div>

              {/* Severity Badge */}
              <div className="mt-6 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-semibold text-red-600">
                  Severity: HIGH - Immediate attention recommended
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {comparisonResults.length === 0 && !aiAnalysis && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BarChart3 className="h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-600 text-center">
                Select two dumps and click "Compare" to see detailed metrics and AI analysis
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </SingleProjectLayout>
  );
}
