import SingleProjectLayout from "@/components/SingleProjectLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Cpu,
  HardDrive,
  Zap,
  TrendingUp,
} from "lucide-react";

const chartData = [
  { time: "00:00", cpu: 45, memory: 52, disk: 38 },
  { time: "04:00", cpu: 52, memory: 58, disk: 42 },
  { time: "08:00", cpu: 48, memory: 55, disk: 40 },
  { time: "12:00", cpu: 61, memory: 65, disk: 48 },
  { time: "16:00", cpu: 55, memory: 60, disk: 45 },
  { time: "20:00", cpu: 67, memory: 72, disk: 52 },
  { time: "24:00", cpu: 58, memory: 62, disk: 46 },
];

const AGENTS = [
  {
    id: 1,
    name: "Production Server 1",
    type: "Java",
    status: "online",
    lastSeen: "2 minutes ago",
  },
  {
    id: 2,
    name: "Production Server 2",
    type: "Linux",
    status: "online",
    lastSeen: "1 minute ago",
  },
  {
    id: 3,
    name: "API Service",
    type: "Python",
    status: "online",
    lastSeen: "30 seconds ago",
  },
  {
    id: 4,
    name: "Cache Server",
    type: "Linux",
    status: "offline",
    lastSeen: "2 hours ago",
  },
];

export default function SingleProjectDashboard() {
  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2">
            Real-time monitoring of your production environment
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                Connected Agents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">3</div>
              <p className="text-xs text-slate-500 mt-1">Out of 4 agents</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Cpu className="h-4 w-4 text-orange-600" />
                Avg CPU Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">54.3%</div>
              <p className="text-xs text-slate-500 mt-1">Last 24 hours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-purple-600" />
                Avg Memory Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">61.4%</div>
              <p className="text-xs text-slate-500 mt-1">Last 24 hours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-green-600" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-semibold text-green-600">Healthy</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">All systems operational</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>System Performance</CardTitle>
              <CardDescription>CPU and Memory usage over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="memory" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Disk Usage</CardTitle>
              <CardDescription>Storage utilization across servers</CardDescription>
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

        {/* Agents Status */}
        <Card>
          <CardHeader>
            <CardTitle>Connected Agents</CardTitle>
            <CardDescription>Status of all monitoring agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center gap-3">
                      {agent.status === "online" ? (
                        <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse" />
                      ) : (
                        <div className="h-3 w-3 bg-slate-300 rounded-full" />
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{agent.name}</p>
                        <p className="text-xs text-slate-500">{agent.type}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p
                        className={`text-sm font-medium ${
                          agent.status === "online"
                            ? "text-green-600"
                            : "text-slate-600"
                        }`}
                      >
                        {agent.status === "online" ? "Online" : "Offline"}
                      </p>
                      <p className="text-xs text-slate-500">{agent.lastSeen}</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900">
              <AlertCircle className="h-5 w-5" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 bg-white rounded border border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Cache Server Offline
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Cache Server has been offline for 2 hours
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SingleProjectLayout>
  );
}
