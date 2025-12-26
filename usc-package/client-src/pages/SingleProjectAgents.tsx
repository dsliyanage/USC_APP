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
import { Plus, Copy, Trash2, Edit2, CheckCircle, AlertCircle, Server } from "lucide-react";
import { toast } from "sonner";

const DUMMY_AGENTS = [
  {
    id: 1,
    name: "Production Server 1",
    type: "Java",
    hostname: "prod-server-01.example.com",
    ip: "192.168.1.100",
    port: 9090,
    status: "online",
    lastSeen: "2 minutes ago",
    apiKey: "sk_prod_1_xxxxxxxxxxxxx",
  },
  {
    id: 2,
    name: "Production Server 2",
    type: "Linux",
    hostname: "prod-server-02.example.com",
    ip: "192.168.1.101",
    port: 9090,
    status: "online",
    lastSeen: "1 minute ago",
    apiKey: "sk_prod_2_xxxxxxxxxxxxx",
  },
  {
    id: 3,
    name: "API Service",
    type: "Python",
    hostname: "api-service.example.com",
    ip: "192.168.1.102",
    port: 9090,
    status: "online",
    lastSeen: "30 seconds ago",
    apiKey: "sk_prod_3_xxxxxxxxxxxxx",
  },
  {
    id: 4,
    name: "Cache Server",
    type: "Linux",
    hostname: "cache-server.example.com",
    ip: "192.168.1.103",
    port: 9090,
    status: "offline",
    lastSeen: "2 hours ago",
    apiKey: "sk_prod_4_xxxxxxxxxxxxx",
  },
];

export default function SingleProjectAgents() {
  const [agents, setAgents] = useState(DUMMY_AGENTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showApiKey, setShowApiKey] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "Java",
    hostname: "",
    ip: "",
    port: "9090",
  });

  const handleAddAgent = () => {
    if (!formData.name.trim() || !formData.hostname.trim() || !formData.ip.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    const newAgent = {
      id: Math.max(...agents.map((a) => a.id), 0) + 1,
      ...formData,
      port: parseInt(formData.port),
      status: "online" as const,
      lastSeen: "just now",
      apiKey: `sk_prod_${agents.length + 1}_xxxxxxxxxxxxx`,
    };

    setAgents([...agents, newAgent]);
    toast.success("Agent registered successfully");
    setFormData({ name: "", type: "Java", hostname: "", ip: "", port: "9090" });
    setIsDialogOpen(false);
  };

  const handleCopyApiKey = (apiKey: string) => {
    navigator.clipboard.writeText(apiKey);
    toast.success("API key copied to clipboard");
  };

  const handleDeleteAgent = (id: number) => {
    setAgents(agents.filter((a) => a.id !== id));
    toast.success("Agent deleted");
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Agents</h1>
            <p className="text-slate-600 mt-2">
              Manage monitoring agents for this project
            </p>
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
                  Add a new monitoring agent to collect statistics
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="agent-name">Agent Name</Label>
                  <Input
                    id="agent-name"
                    placeholder="e.g., Production Server 1"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="agent-type">Agent Type</Label>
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
                      <SelectItem value="Java">Java Application</SelectItem>
                      <SelectItem value="Linux">Linux Server</SelectItem>
                      <SelectItem value="Python">Python Service</SelectItem>
                      <SelectItem value="Custom">Custom Script</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="hostname">Hostname/FQDN</Label>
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
                  <Label htmlFor="ip">IP Address</Label>
                  <Input
                    id="ip"
                    placeholder="e.g., 192.168.1.100"
                    value={formData.ip}
                    onChange={(e) =>
                      setFormData({ ...formData, ip: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    type="number"
                    value={formData.port}
                    onChange={(e) =>
                      setFormData({ ...formData, port: e.target.value })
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
                    onClick={handleAddAgent}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Register
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Agents Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registered Agents</CardTitle>
            <CardDescription>
              All monitoring agents connected to this project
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
                    <TableHead>IP Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Seen</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Server className="h-4 w-4 text-slate-400" />
                          {agent.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{agent.type}</TableCell>
                      <TableCell className="text-sm">{agent.hostname}</TableCell>
                      <TableCell className="text-sm font-mono">{agent.ip}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {agent.status === "online" ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              <span className="text-sm text-green-600">Online</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-4 w-4 text-slate-400" />
                              <span className="text-sm text-slate-600">Offline</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {agent.lastSeen}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setShowApiKey(
                                showApiKey === agent.id ? null : agent.id
                              )
                            }
                            title="Show API Key"
                          >
                            {showApiKey === agent.id ? "Hide" : "Show"} Key
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyApiKey(agent.apiKey)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteAgent(agent.id)}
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

        {/* API Key Display */}
        {showApiKey && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">API Key</CardTitle>
              <CardDescription>
                Use this key to configure the agent
              </CardDescription>
            </CardHeader>
            <CardContent>
              {agents
                .filter((a) => a.id === showApiKey)
                .map((agent) => (
                  <div key={agent.id} className="space-y-3">
                    <div className="bg-white p-4 rounded border border-blue-200 font-mono text-sm break-all">
                      {agent.apiKey}
                    </div>
                    <Button
                      onClick={() => handleCopyApiKey(agent.apiKey)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy API Key
                    </Button>
                  </div>
                ))}
            </CardContent>
          </Card>
        )}

        {/* Installation Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Installation Instructions</CardTitle>
            <CardDescription>
              How to install and configure agents
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900">Java Application</h3>
              <pre className="bg-slate-100 p-4 rounded text-sm overflow-x-auto">
                {`-javaagent:/path/to/agent.jar=\\
  server=https://collector.example.com:9090,\\
  apiKey=YOUR_API_KEY`}
              </pre>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900">Linux Server</h3>
              <pre className="bg-slate-100 p-4 rounded text-sm overflow-x-auto">
                {`curl -O https://collector.example.com/agents/linux
chmod +x stat-collector
./stat-collector --api-key YOUR_API_KEY`}
              </pre>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-900">Python Service</h3>
              <pre className="bg-slate-100 p-4 rounded text-sm overflow-x-auto">
                {`pip install stat-collector
from stat_collector import StatCollector
collector = StatCollector(api_key="YOUR_API_KEY")
collector.start()`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </SingleProjectLayout>
  );
}
