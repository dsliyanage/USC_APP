/**
 * Agent installation package generator
 * Generates downloadable agent packages with pre-configured settings
 */

export interface AgentInstallerConfig {
  agentId: number;
  apiKey: string;
  serverUrl: string;
  projectId: number;
  agentName: string;
  agentType: "java" | "linux" | "python" | "windows";
  collectionInterval?: number;
  enableSSL?: boolean;
}

/**
 * Generate Java agent installer script
 */
export function generateJavaAgentScript(config: AgentInstallerConfig): string {
  return `#!/bin/bash
# Universal Stat Collector - Java Agent Installer
# Agent: ${config.agentName}
# Generated: ${new Date().toISOString()}

set -e

echo "Installing Java Stat Collector Agent..."

# Configuration
AGENT_ID="${config.agentId}"
API_KEY="${config.apiKey}"
SERVER_URL="${config.serverUrl}"
PROJECT_ID="${config.projectId}"
COLLECTION_INTERVAL="${config.collectionInterval || 60}"
ENABLE_SSL="${config.enableSSL ? 'true' : 'false'}"

# Installation directory
INSTALL_DIR="/opt/stat-collector-agent"
mkdir -p $INSTALL_DIR

# Create configuration file
cat > $INSTALL_DIR/config.properties << EOF
# Stat Collector Agent Configuration
agent.id=$AGENT_ID
agent.name=${config.agentName}
agent.type=java
api.key=$API_KEY
server.url=$SERVER_URL
project.id=$PROJECT_ID
collection.interval=$COLLECTION_INTERVAL
ssl.enabled=$ENABLE_SSL

# Java-specific settings
java.jmap.enabled=true
java.jstat.enabled=true
java.heap.dump.enabled=true
java.gc.log.enabled=true
java.thread.dump.enabled=true

# Heartbeat settings
heartbeat.interval=30
heartbeat.timeout=60

# Logging
log.level=INFO
log.file=$INSTALL_DIR/agent.log
log.max.size=10485760
log.max.backups=5
EOF

echo "Configuration created at $INSTALL_DIR/config.properties"

# Download agent JAR
echo "Downloading agent JAR..."
curl -f -o $INSTALL_DIR/stat-collector-agent.jar \\
  -H "Authorization: Bearer $API_KEY" \\
  "$SERVER_URL/api/agent/download/java"

chmod +x $INSTALL_DIR/stat-collector-agent.jar

# Create systemd service
sudo tee /etc/systemd/system/stat-collector-agent.service > /dev/null << EOF
[Unit]
Description=Stat Collector Agent
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$INSTALL_DIR
ExecStart=/usr/bin/java -jar $INSTALL_DIR/stat-collector-agent.jar -c $INSTALL_DIR/config.properties
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable stat-collector-agent
sudo systemctl start stat-collector-agent

echo "Agent installed and started successfully!"
echo "Service status: \$(systemctl status stat-collector-agent --no-pager)"
echo ""
echo "View logs: sudo journalctl -u stat-collector-agent -f"
`;
}

/**
 * Generate Linux agent installer script
 */
export function generateLinuxAgentScript(config: AgentInstallerConfig): string {
  return `#!/bin/bash
# Universal Stat Collector - Linux Agent Installer
# Agent: ${config.agentName}
# Generated: ${new Date().toISOString()}

set -e

echo "Installing Linux Stat Collector Agent..."

# Configuration
AGENT_ID="${config.agentId}"
API_KEY="${config.apiKey}"
SERVER_URL="${config.serverUrl}"
PROJECT_ID="${config.projectId}"
COLLECTION_INTERVAL="${config.collectionInterval || 60}"

# Installation directory
INSTALL_DIR="/opt/stat-collector-agent"
mkdir -p $INSTALL_DIR

# Create configuration file
cat > $INSTALL_DIR/config.sh << EOF
#!/bin/bash
# Stat Collector Agent Configuration

export AGENT_ID="$AGENT_ID"
export API_KEY="$API_KEY"
export SERVER_URL="$SERVER_URL"
export PROJECT_ID="$PROJECT_ID"
export COLLECTION_INTERVAL=$COLLECTION_INTERVAL

# Linux-specific settings
export COLLECT_CPU=true
export COLLECT_MEMORY=true
export COLLECT_DISK=true
export COLLECT_NETWORK=true
export COLLECT_PROCESSES=true
export COLLECT_SYSTEM_LOAD=true
EOF

chmod +x $INSTALL_DIR/config.sh

# Create collection script
cat > $INSTALL_DIR/collect.sh << 'SCRIPT'
#!/bin/bash
source /opt/stat-collector-agent/config.sh

# Collect CPU stats
CPU_USAGE=\$(top -bn1 | grep "Cpu(s)" | awk '{print \$2}' | cut -d'%' -f1)

# Collect memory stats
MEM_TOTAL=\$(free -m | grep Mem | awk '{print \$2}')
MEM_USED=\$(free -m | grep Mem | awk '{print \$3}')
MEM_PERCENT=\$((MEM_USED * 100 / MEM_TOTAL))

# Collect disk stats
DISK_USAGE=\$(df -h / | tail -1 | awk '{print \$5}' | cut -d'%' -f1)

# Collect load average
LOAD_AVG=\$(cat /proc/loadavg | awk '{print \$1}')

# Submit stats
curl -X POST "$SERVER_URL/api/agent/\$AGENT_ID/stats" \\
  -H "Authorization: Bearer \$API_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{
    \"agentId\": \$AGENT_ID,
    \"timestamp\": \$(date +%s000),
    \"metrics\": {
      \"cpu_usage\": \$CPU_USAGE,
      \"memory_total\": \$MEM_TOTAL,
      \"memory_used\": \$MEM_USED,
      \"memory_percent\": \$MEM_PERCENT,
      \"disk_usage\": \$DISK_USAGE,
      \"load_average\": \$LOAD_AVG
    }
  }"
SCRIPT

chmod +x $INSTALL_DIR/collect.sh

# Create cron job
CRON_CMD="*/$COLLECTION_INTERVAL * * * * /opt/stat-collector-agent/collect.sh"
(crontab -l 2>/dev/null || echo "") | grep -v "stat-collector" | crontab -
(crontab -l 2>/dev/null || echo ""; echo "$CRON_CMD") | crontab -

echo "Agent installed successfully!"
echo "Collection interval: $COLLECTION_INTERVAL seconds"
echo "View logs: tail -f /var/log/syslog | grep stat-collector"
`;
}

/**
 * Generate Python agent installer script
 */
export function generatePythonAgentScript(config: AgentInstallerConfig): string {
  return `#!/bin/bash
# Universal Stat Collector - Python Agent Installer
# Agent: ${config.agentName}
# Generated: ${new Date().toISOString()}

set -e

echo "Installing Python Stat Collector Agent..."

# Configuration
AGENT_ID="${config.agentId}"
API_KEY="${config.apiKey}"
SERVER_URL="${config.serverUrl}"
PROJECT_ID="${config.projectId}"
COLLECTION_INTERVAL="${config.collectionInterval || 60}"

# Installation directory
INSTALL_DIR="/opt/stat-collector-agent"
mkdir -p $INSTALL_DIR

# Create Python agent script
cat > $INSTALL_DIR/agent.py << 'PYTHON'
#!/usr/bin/env python3
import os
import sys
import json
import time
import requests
import psutil
from datetime import datetime

# Configuration
AGENT_ID = os.getenv('AGENT_ID', '${config.agentId}')
API_KEY = os.getenv('API_KEY', '${config.apiKey}')
SERVER_URL = os.getenv('SERVER_URL', '${config.serverUrl}')
COLLECTION_INTERVAL = int(os.getenv('COLLECTION_INTERVAL', '${config.collectionInterval || 60}'))

def collect_metrics():
    """Collect system metrics"""
    metrics = {
        'timestamp': int(time.time() * 1000),
        'cpu_percent': psutil.cpu_percent(interval=1),
        'memory': {
            'total': psutil.virtual_memory().total,
            'used': psutil.virtual_memory().used,
            'percent': psutil.virtual_memory().percent,
        },
        'disk': {
            'total': psutil.disk_usage('/').total,
            'used': psutil.disk_usage('/').used,
            'percent': psutil.disk_usage('/').percent,
        },
        'network': dict(psutil.net_io_counters()._asdict()),
        'processes': len(psutil.pids()),
        'load_average': os.getloadavg(),
    }
    return metrics

def submit_metrics(metrics):
    """Submit metrics to server"""
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json',
    }
    
    data = {
        'agentId': AGENT_ID,
        'timestamp': metrics['timestamp'],
        'metrics': metrics,
    }
    
    try:
        response = requests.post(
            f'{SERVER_URL}/api/agent/{AGENT_ID}/stats',
            json=data,
            headers=headers,
            timeout=10
        )
        response.raise_for_status()
        print(f'[{datetime.now()}] Metrics submitted successfully')
    except Exception as e:
        print(f'[{datetime.now()}] Error submitting metrics: {e}')

def main():
    """Main agent loop"""
    print(f'Starting Stat Collector Agent (ID: {AGENT_ID})')
    print(f'Server: {SERVER_URL}')
    print(f'Collection interval: {COLLECTION_INTERVAL}s')
    
    while True:
        try:
            metrics = collect_metrics()
            submit_metrics(metrics)
            time.sleep(COLLECTION_INTERVAL)
        except KeyboardInterrupt:
            print('Agent stopped')
            break
        except Exception as e:
            print(f'Error: {e}')
            time.sleep(COLLECTION_INTERVAL)

if __name__ == '__main__':
    main()
PYTHON

chmod +x $INSTALL_DIR/agent.py

# Create requirements file
cat > $INSTALL_DIR/requirements.txt << EOF
requests>=2.28.0
psutil>=5.9.0
EOF

# Install Python dependencies
pip3 install -r $INSTALL_DIR/requirements.txt

# Create systemd service
sudo tee /etc/systemd/system/stat-collector-agent.service > /dev/null << EOF
[Unit]
Description=Stat Collector Agent (Python)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$INSTALL_DIR
Environment="AGENT_ID=$AGENT_ID"
Environment="API_KEY=$API_KEY"
Environment="SERVER_URL=$SERVER_URL"
Environment="COLLECTION_INTERVAL=$COLLECTION_INTERVAL"
ExecStart=/usr/bin/python3 $INSTALL_DIR/agent.py
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable stat-collector-agent
sudo systemctl start stat-collector-agent

echo "Python agent installed and started successfully!"
`;
}

/**
 * Generate Windows agent installer script (PowerShell)
 */
export function generateWindowsAgentScript(config: AgentInstallerConfig): string {
  return `# Universal Stat Collector - Windows Agent Installer
# Agent: ${config.agentName}
# Generated: ${new Date().toISOString()}

Write-Host "Installing Windows Stat Collector Agent..."

# Configuration
$AgentID = "${config.agentId}"
$ApiKey = "${config.apiKey}"
$ServerUrl = "${config.serverUrl}"
$ProjectID = "${config.projectId}"
$CollectionInterval = ${config.collectionInterval || 60}

# Installation directory
$InstallDir = "C:\\Program Files\\StatCollectorAgent"
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

# Create configuration file
$ConfigContent = @"
# Stat Collector Agent Configuration
AgentID=$AgentID
ApiKey=$ApiKey
ServerUrl=$ServerUrl
ProjectID=$ProjectID
CollectionInterval=$CollectionInterval
EnableSSL=${config.enableSSL ? 'true' : 'false'}
"@

Set-Content -Path "$InstallDir\\config.ini" -Value $ConfigContent

# Create PowerShell collection script
$ScriptContent = @"
# Load configuration
$Config = @{}
Get-Content "$InstallDir\\config.ini" | ForEach-Object {
    if ($_ -match '=') {
        $key, $value = $_ -split '=', 2
        $Config[$key.Trim()] = $value.Trim()
    }
}

# Collect metrics
$Metrics = @{
    timestamp = [int64](Get-Date -UFormat %s) * 1000
    cpu_percent = (Get-WmiObject win32_processor | Measure-Object -Property LoadPercentage -Average).Average
    memory = @{
        total = (Get-WmiObject Win32_ComputerSystem).TotalPhysicalMemory
        available = (Get-WmiObject Win32_OperatingSystem).FreePhysicalMemory * 1024
    }
    disk = @{
        total = (Get-Volume C:).Size
        used = (Get-Volume C:).SizeRemaining
    }
}

# Submit metrics
$Headers = @{
    "Authorization" = "Bearer \$(\$Config['ApiKey'])"
    "Content-Type" = "application/json"
}

$Body = @{
    agentId = [int]$Config['AgentID']
    timestamp = $Metrics.timestamp
    metrics = $Metrics
} | ConvertTo-Json

Invoke-WebRequest -Uri "\$\(\$Config['ServerUrl']\)/api/agent/\$\(\$Config['AgentID']\)/stats" \`\n    -Method POST \`\n    -Headers \$Headers \`\n    -Body \$Body \`\n    -ContentType "application/json"

Write-Host "Metrics submitted at \$(Get-Date)"
"@

Set-Content -Path "$InstallDir\\collect.ps1" -Value $ScriptContent

# Create scheduled task
$TaskAction = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File '$InstallDir\\collect.ps1'"
$TaskTrigger = New-ScheduledTaskTrigger -RepetitionInterval (New-TimeSpan -Seconds $CollectionInterval) -Once -At (Get-Date)
$TaskSettings = New-ScheduledTaskSettingsSet -RunOnlyIfNetworkAvailable -RestartCount 3

Register-ScheduledTask -TaskName "StatCollectorAgent" -Action $TaskAction -Trigger $TaskTrigger -Settings $TaskSettings -Force

Write-Host "Agent installed successfully!"
Write-Host "Scheduled task created: StatCollectorAgent"
Write-Host "Collection interval: $CollectionInterval seconds"
`;
}

/**
 * Generate installer package metadata
 */
export function generateInstallerMetadata(config: AgentInstallerConfig): Record<string, unknown> {
  return {
    agentId: config.agentId,
    agentName: config.agentName,
    agentType: config.agentType,
    serverUrl: config.serverUrl,
    projectId: config.projectId,
    collectionInterval: config.collectionInterval || 60,
    enableSSL: config.enableSSL || false,
    generatedAt: new Date().toISOString(),
    version: "1.0.0",
    supportedPlatforms: {
      java: ["Linux", "Windows", "macOS"],
      linux: ["Ubuntu", "CentOS", "Debian"],
      python: ["Linux", "Windows", "macOS"],
      windows: ["Windows 10", "Windows Server 2019+"],
    },
  };
}

/**
 * Get installer script based on agent type
 */
export function getInstallerScript(config: AgentInstallerConfig): string {
  switch (config.agentType) {
    case "java":
      return generateJavaAgentScript(config);
    case "linux":
      return generateLinuxAgentScript(config);
    case "python":
      return generatePythonAgentScript(config);
    case "windows":
      return generateWindowsAgentScript(config);
    default:
      throw new Error(`Unsupported agent type: ${config.agentType}`);
  }
}

