import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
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
import {
  Plus,
  Server,
  Circle,
  Copy,
  Trash2,
  Settings,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

// Dummy agent data
const DUMMY_AGENTS = [
  {
    id: 1,
    name: "Production Java App",
    type: "java",
    hostname: "prod-server-01.example.com",
    ipAddress: "192.168.1.100",
    port: 9090,
    status: "online",
    lastHeartbeat: new Date(Date.now() - 30000),
    apiKey: "agent-abc123def456ghi789jkl012",
    statTypes: ["heap_memory", "gc_time", "thread_count"],
  },
  {
    id: 2,
    name: "Linux Server Monitoring",
    type: "linux",
    hostname: "linux-server-02.example.com",
    ipAddress: "192.168.1.101",
    port: 9090,
    status: "online",
    lastHeartbeat: new Date(Date.now() - 45000),
    apiKey: "agent-mno345pqr678stu901vwx234",
    statTypes: ["cpu_usage", "memory_usage", "disk_io"],
  },
  {
    id: 3,
    name: "Python Analytics Service",
    type: "python",
    hostname: "analytics-server.example.com",
    ipAddress: "192.168.1.102",
    port: 9091,
    status: "offline",
    lastHeartbeat: new Date(Date.now() - 3600000),
    apiKey: "agent-yz567abc890def123ghi456jk",
    statTypes: ["request_count", "response_time", "error_rate"],
  },
  {
    id: 4,
    name: "Database Server",
    type: "custom",
    hostname: "db-server.example.com",
    ipAddress: "192.168.1.103",
    port: 3306,
    status: "online",
    lastHeartbeat: new Date(Date.now() - 60000),
    apiKey: "agent-lm789nop012qrs345tuv678wx",
    statTypes: ["query_time", "connection_count", "cache_hit_ratio"],
  },
];

export default function Agents() {
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [agents, setAgents] = useState(DUMMY_AGENTS);
  const [showApiKey, setShowApiKey] = useState<{ [key: number]: boolean }>({});
  const [formData, setFormData] = useState({
    name: "",
    type: "java",
    hostname: "",
    ipAddress: "",
    port: 9090,
  });

  const handleCreateAgent = () => {
    if (!formData.name.trim()) {
      toast.error("Agent name is required");
      return;
    }

    const newAgent = {
      id: Math.max(...agents.map((a) => a.id), 0) + 1,
      ...formData,
      status: "offline" as const,
      lastHeartbeat: new Date(),
      apiKey: `agent-${Math.random().toString(36).substring(2, 28)}`,
      statTypes: [],
    };

    setAgents([...agents, newAgent]);
    toast.success("Agent created successfully");
    setFormData({ name: "", type: "java", hostname: "", ipAddress: "", port: 9090 });
    setIsDialogOpen(false);
  };

  const handleDeleteAgent = (id: number) => {
    setAgents(agents.filter((a) => a.id !== id));
    toast.success("Agent deleted");
  };

  const copyApiKey = (apiKey: string) => {
    navigator.clipboard.writeText(apiKey);
    toast.success("API key copied to clipboard");
  };

  const getStatusColor = (status: string) => {
    return status === "online" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const getStatusDot = (status: string) => {
    return status === "online" ? "text-green-500" : "text-red-500";
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Agents</h1>
            <p className="text-slate-600 mt-2">Manage stat collector agents</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Register Agent
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register New Agent</DialogTitle>
                <DialogDescription>
                  Register a new stat collector agent on your monitored system.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Agent Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Production Java App"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="type">Agent Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="java">Java Application</SelectItem>
                      <SelectItem value="linux">Linux Server</SelectItem>
                      <SelectItem value="python">Python Service</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="hostname">Hostname</Label>
                  <Input
                    id="hostname"
                    placeholder="e.g., server.example.com"
                    value={formData.hostname}
                    onChange={(e) =>
                      setFormData({ ...formData, hostname: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="ipAddress">IP Address</Label>
                  <Input
                    id="ipAddress"
                    placeholder="e.g., 192.168.1.100"
                    value={formData.ipAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, ipAddress: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    type="number"
                    placeholder="9090"
                    value={formData.port}
                    onChange={(e) =>
                      setFormData({ ...formData, port: parseInt(e.target.value) })
                    }
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateAgent}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Register
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Agents Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agents.length}</div>
              <p className="text-xs text-slate-500">Registered agents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Online</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {agents.filter((a) => a.status === "online").length}
              </div>
              <p className="text-xs text-slate-500">Currently connected</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Offline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {agents.filter((a) => a.status === "offline").length}
              </div>
              <p className="text-xs text-slate-500">Not responding</p>
            </CardContent>
          </Card>
        </div>

        {/* Agents Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registered Agents</CardTitle>
            <CardDescription>
              All stat collector agents in your system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Hostname</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Heartbeat</TableHead>
                    <TableHead>API Key</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="font-medium">{agent.name}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {agent.type}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">{agent.hostname}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Circle
                            className={`h-2 w-2 ${getStatusDot(agent.status)}`}
                            fill="currentColor"
                          />
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                            {agent.status}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {agent.lastHeartbeat.toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-slate-100 px-2 py-1 rounded">
                            {showApiKey[agent.id]
                              ? agent.apiKey
                              : agent.apiKey.substring(0, 8) + "..."}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setShowApiKey({
                                ...showApiKey,
                                [agent.id]: !showApiKey[agent.id],
                              })
                            }
                          >
                            {showApiKey[agent.id] ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyApiKey(agent.apiKey)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteAgent(agent.id)}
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
    </DashboardLayout>
  );
}
