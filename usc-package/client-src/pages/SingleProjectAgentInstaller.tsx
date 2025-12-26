import { useState } from "react";
import SingleProjectLayout from "@/components/SingleProjectLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Copy,
  Download,
  Check,
  Code,
  Terminal,
  FileJson,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

const AGENT_TYPES = [
  {
    id: "java",
    name: "Java Agent",
    description: "For Java applications with jmap, jstat, and heap dump support",
    icon: "☕",
    platforms: ["Linux", "Windows", "macOS"],
    features: ["Heap Dumps", "Thread Dumps", "GC Logs", "JVM Metrics"],
  },
  {
    id: "linux",
    name: "Linux Agent",
    description: "System-level monitoring for Linux servers",
    icon: "🐧",
    platforms: ["Ubuntu", "CentOS", "Debian"],
    features: ["CPU", "Memory", "Disk", "Network", "Processes"],
  },
  {
    id: "python",
    name: "Python Agent",
    description: "Lightweight Python-based agent for any platform",
    icon: "🐍",
    platforms: ["Linux", "Windows", "macOS"],
    features: ["System Metrics", "Process Monitoring", "Custom Scripts"],
  },
  {
    id: "windows",
    name: "Windows Agent",
    description: "Native Windows monitoring with PowerShell",
    icon: "🪟",
    platforms: ["Windows 10", "Windows Server 2019+"],
    features: ["WMI Metrics", "Performance Counters", "Event Logs"],
  },
];

const SAMPLE_SCRIPTS = {
  java: `#!/bin/bash
# Java Agent Installation Script
# Download and execute this script on your Java server

curl -s https://your-server.com/api/agent/download/java | bash`,
  linux: `#!/bin/bash
# Linux Agent Installation Script
# Download and execute this script on your Linux server

curl -s https://your-server.com/api/agent/download/linux | bash`,
  python: `#!/bin/bash
# Python Agent Installation Script
# Download and execute this script on your server

curl -s https://your-server.com/api/agent/download/python | bash`,
  windows: `# Windows Agent Installation Script (PowerShell)
# Run this in PowerShell as Administrator

$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://your-server.com/api/agent/download/windows" -OutFile "install.ps1"
.\\install.ps1`,
};

export default function SingleProjectAgentInstaller() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const handleCopyScript = (scriptId: string) => {
    const script = SAMPLE_SCRIPTS[scriptId as keyof typeof SAMPLE_SCRIPTS];
    navigator.clipboard.writeText(script);
    setCopiedScript(scriptId);
    toast.success("Script copied to clipboard");
    setTimeout(() => setCopiedScript(null), 2000);
  };

  const handleDownloadScript = (scriptId: string) => {
    const script = SAMPLE_SCRIPTS[scriptId as keyof typeof SAMPLE_SCRIPTS];
    const element = document.createElement("a");
    element.setAttribute("href", `data:text/plain;charset=utf-8,${encodeURIComponent(script)}`);
    element.setAttribute("download", `install-${scriptId}-agent.sh`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Script downloaded");
  };

  return (
    <SingleProjectLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Agent Installation</h1>
          <p className="text-slate-600 mt-2">
            Download and install monitoring agents for your infrastructure
          </p>
        </div>

        {/* Quick Start Alert */}
        <Alert className="border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Quick Start:</strong> Select an agent type below, copy the installation script, and run it on your target system. The agent will automatically register with your project.
          </AlertDescription>
        </Alert>

        {/* Agent Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AGENT_TYPES.map((agent) => (
            <Card
              key={agent.id}
              className={`cursor-pointer transition-all ${
                selectedAgent === agent.id
                  ? "border-blue-500 bg-blue-50"
                  : "hover:border-slate-400"
              }`}
              onClick={() => setSelectedAgent(agent.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-3xl mb-2">{agent.icon}</div>
                    <CardTitle>{agent.name}</CardTitle>
                    <CardDescription className="mt-2">{agent.description}</CardDescription>
                  </div>
                  {selectedAgent === agent.id && (
                    <Check className="h-5 w-5 text-blue-600" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-2">SUPPORTED PLATFORMS</p>
                  <div className="flex flex-wrap gap-1">
                    {agent.platforms.map((platform) => (
                      <span
                        key={platform}
                        className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-2">FEATURES</p>
                  <ul className="text-sm text-slate-600 space-y-1">
                    {agent.features.map((feature) => (
                      <li key={feature}>• {feature}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Installation Instructions */}
        {selectedAgent && (
          <Card>
            <CardHeader>
              <CardTitle>Installation Instructions</CardTitle>
              <CardDescription>
                Follow these steps to install the {AGENT_TYPES.find((a) => a.id === selectedAgent)?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="script" className="space-y-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="script" className="flex items-center gap-2">
                    <Terminal className="h-4 w-4" />
                    Script
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Manual
                  </TabsTrigger>
                  <TabsTrigger value="config" className="flex items-center gap-2">
                    <FileJson className="h-4 w-4" />
                    Config
                  </TabsTrigger>
                </TabsList>

                {/* Script Tab */}
                <TabsContent value="script" className="space-y-4">
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    <pre>{SAMPLE_SCRIPTS[selectedAgent as keyof typeof SAMPLE_SCRIPTS]}</pre>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleCopyScript(selectedAgent)}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      {copiedScript === selectedAgent ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Script
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => handleDownloadScript(selectedAgent)}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download Script
                    </Button>
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Run the script with appropriate permissions (sudo for Linux/macOS, Administrator for Windows)
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                {/* Manual Tab */}
                <TabsContent value="manual" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Step 1: Download Agent</h4>
                      <p className="text-sm text-slate-600 mb-2">
                        Download the agent package for your platform:
                      </p>
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full justify-start">
                          <Download className="h-4 w-4 mr-2" />
                          stat-collector-agent-{selectedAgent}-1.0.0.tar.gz
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Step 2: Extract & Configure</h4>
                      <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-sm">
                        <pre>{`tar xzf stat-collector-agent-${selectedAgent}-1.0.0.tar.gz
cd stat-collector-agent
cp config.example.properties config.properties
# Edit config.properties with your settings`}</pre>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Step 3: Install & Start</h4>
                      <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-sm">
                        <pre>{`sudo ./install.sh
sudo systemctl start stat-collector-agent
sudo systemctl status stat-collector-agent`}</pre>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Step 4: Verify Installation</h4>
                      <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-sm">
                        <pre>{`sudo journalctl -u stat-collector-agent -f
# Should show "Agent registered successfully"`}</pre>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Config Tab */}
                <TabsContent value="config" className="space-y-4">
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    <pre>{`# Stat Collector Agent Configuration
agent.id=YOUR_AGENT_ID
agent.name=My ${selectedAgent} Agent
api.key=YOUR_API_KEY
server.url=https://your-server.com
project.id=YOUR_PROJECT_ID
collection.interval=60

# ${selectedAgent.charAt(0).toUpperCase() + selectedAgent.slice(1)}-specific settings
${
  selectedAgent === "java"
    ? `java.jmap.enabled=true
java.jstat.enabled=true
java.heap.dump.enabled=true`
    : selectedAgent === "linux"
      ? `collect.cpu=true
collect.memory=true
collect.disk=true
collect.network=true`
      : selectedAgent === "python"
        ? `python.process.monitoring=true
python.custom.scripts=true`
        : `windows.wmi.enabled=true
windows.perfmon.enabled=true`
}

# Logging
log.level=INFO
log.file=/var/log/stat-collector-agent.log`}</pre>
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Replace YOUR_AGENT_ID, YOUR_API_KEY, and YOUR_PROJECT_ID with actual values from your project settings.
                    </AlertDescription>
                  </Alert>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Requirements */}
        <Card>
          <CardHeader>
            <CardTitle>System Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Minimum Requirements</h4>
                <ul className="text-sm text-slate-600 space-y-2">
                  <li>• CPU: 1 core minimum</li>
                  <li>• RAM: 256 MB minimum</li>
                  <li>• Disk: 100 MB free space</li>
                  <li>• Network: Outbound HTTPS access to server</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Recommended</h4>
                <ul className="text-sm text-slate-600 space-y-2">
                  <li>• CPU: 2+ cores</li>
                  <li>• RAM: 512 MB - 1 GB</li>
                  <li>• Disk: 1 GB free space</li>
                  <li>• Network: 1 Mbps minimum bandwidth</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card>
          <CardHeader>
            <CardTitle>Troubleshooting</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm mb-2">Agent not connecting?</h4>
                <p className="text-sm text-slate-600">
                  Check firewall rules, verify API key, and ensure server URL is correct. View logs with: <code className="bg-slate-100 px-2 py-1 rounded text-xs">sudo journalctl -u stat-collector-agent -f</code>
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">High CPU usage?</h4>
                <p className="text-sm text-slate-600">
                  Increase collection interval in config.properties. Default is 60 seconds, try 300 seconds for less frequent collection.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Permission denied errors?</h4>
                <p className="text-sm text-slate-600">
                  Run installation with sudo and ensure the agent process runs with appropriate user permissions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SingleProjectLayout>
  );
}
