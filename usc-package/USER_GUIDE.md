# Universal Stat Collector - User Guide

## Overview

The Universal Stat Collector is an enterprise-grade monitoring and statistics collection platform designed to aggregate, analyze, and visualize system metrics from multiple sources. It provides a centralized dashboard for managing agents, generating reports, and creating custom monitoring dashboards.

---

## Getting Started

### 1. Authentication

The platform uses OAuth authentication through Manus. To access the system:

1. Navigate to the application URL
2. Click "Sign in" on the home page
3. Complete the OAuth authentication flow
4. You will be redirected to the dashboard

### 2. Dashboard Overview

The main dashboard displays:

- **Total Projects** - Number of active monitoring projects
- **Connected Agents** - Agents currently reporting statistics
- **Total Metrics** - Count of collected statistics
- **System Status** - Overall system health indicator
- **Your Projects** - Quick access to your projects
- **Getting Started Guide** - Step-by-step setup instructions

---

## Core Features

### Projects Management

Projects organize your monitoring infrastructure by logical groupings (e.g., Production, Development, Infrastructure).

**Creating a Project:**

1. Navigate to **Projects** from the sidebar
2. Click **New Project**
3. Enter project name and optional description
4. Click **Create**

**Project Actions:**

- **View Details** - See project information and associated agents
- **Edit** - Modify project name and description
- **Delete** - Remove project (requires confirmation)

### Agent Management

Agents are deployed on monitored systems to collect statistics and report them to the central server.

**Registering an Agent:**

1. Navigate to **Agents** from the sidebar
2. Click **Register Agent**
3. Fill in agent details:
   - **Agent Name** - Descriptive name for the agent
   - **Agent Type** - Java, Linux, Python, or Custom
   - **Hostname** - FQDN or IP address of the monitored system
   - **IP Address** - IPv4 address for direct communication
   - **Port** - Communication port (default: 9090)
4. Click **Register**
5. Copy the generated API key for agent configuration

**Agent Status:**

- **Online** - Agent is actively reporting statistics
- **Offline** - Agent has not reported within the timeout period

**Agent Actions:**

- **View API Key** - Show/hide the agent's API key
- **Copy API Key** - Copy to clipboard for agent configuration
- **Configure** - Adjust agent settings and stat types
- **Delete** - Remove agent from monitoring

### Reports

Reports provide comprehensive analysis of collected statistics with optional AI-powered insights.

**Available Report Templates:**

1. **Performance Report** - Detailed performance metrics and trends
2. **Health Check** - System health overview and status
3. **Data Analysis** - In-depth statistical analysis
4. **Capacity Planning** - Resource utilization forecasts
5. **AI Insights** - Anomaly detection and intelligent recommendations

**Generating a Report:**

1. Navigate to **Reports** from the sidebar
2. Click **Generate Report**
3. Enter report name
4. Select template
5. Choose project
6. Click **Generate**
7. Report will be generated and added to the list

**Report Actions:**

- **View** - Open and read the report
- **Download** - Save report as PDF
- **Delete** - Remove report from history

### Dashboards

Create custom dashboards to visualize real-time and historical metrics.

**Creating a Dashboard:**

1. Navigate to **Dashboards** from the sidebar
2. Click **Create Dashboard**
3. Enter dashboard name and description
4. Select project
5. Click **Create**

**Dashboard Features:**

- **Real-time Charts** - CPU, Memory, and Disk usage graphs
- **Statistics Cards** - Key metrics at a glance
- **Customizable Widgets** - Add/remove metrics as needed
- **Time Range Selection** - View data for custom periods

**Dashboard Actions:**

- **View Dashboard** - Open and interact with visualizations
- **Edit** - Modify dashboard layout and widgets
- **Delete** - Remove dashboard

### Administration Panel

The Administration panel provides system-wide configuration and user management.

**User Management:**

1. Navigate to **Administration** → **Users**
2. Click **Add User**
3. Enter user details:
   - **Full Name** - User's display name
   - **Email** - User's email address
   - **Role** - Admin, Editor, or Viewer
4. Click **Add User**

**User Roles:**

- **Admin** - Full system access, can manage users and settings
- **Editor** - Can create/edit projects, agents, and reports
- **Viewer** - Read-only access to dashboards and reports

**Addons Management:**

1. Navigate to **Administration** → **Addons**
2. Browse available extensions
3. Click **Install** to enable addon
4. Click **Uninstall** to disable addon

**Available Addons:**

- **Python Stats Collector** - Collect statistics from Python applications
- **Kubernetes Integration** - Monitor Kubernetes clusters
- **Prometheus Exporter** - Export metrics to Prometheus
- **Grafana Integration** - Sync dashboards with Grafana

**System Settings:**

1. Navigate to **Administration** → **Settings**
2. Click **Edit Settings**
3. Configure:
   - **Max Agents** - Maximum agents per system
   - **Max Projects** - Maximum projects allowed
   - **Data Retention** - Days to retain historical data
4. Click **Save Settings**

---

## Agent Configuration

### Java Application Monitoring

**Supported Statistics:**

- Heap Memory Usage
- Garbage Collection Time
- Thread Count
- Class Loading
- JVM Uptime

**Installation:**

1. Download the Java agent from the system
2. Configure JVM startup parameters:
   ```
   -javaagent:/path/to/agent.jar=server=https://collector.example.com:9090,apiKey=agent-xxxxx
   ```
3. Restart the application
4. Verify agent status in the UI

### Linux Server Monitoring

**Supported Statistics:**

- CPU Usage (%)
- Memory Usage (%)
- Disk I/O (reads/writes)
- Network Traffic
- Process Information

**Installation:**

1. Download the Linux agent
2. Extract to `/opt/stat-collector/`
3. Configure `/opt/stat-collector/config.yaml`:
   ```yaml
   server: https://collector.example.com:9090
   apiKey: agent-xxxxx
   interval: 60
   ```
4. Start the agent: `systemctl start stat-collector`
5. Enable auto-start: `systemctl enable stat-collector`

### Python Service Monitoring

**Supported Statistics:**

- Request Count
- Response Time
- Error Rate
- Memory Usage
- CPU Usage

**Installation:**

1. Install via pip: `pip install stat-collector-python`
2. Initialize in your application:
   ```python
   from stat_collector import StatCollector
   
   collector = StatCollector(
       server="https://collector.example.com:9090",
       api_key="agent-xxxxx"
   )
   collector.start()
   ```
3. Verify agent status in the UI

---

## Best Practices

### Project Organization

- Create separate projects for different environments (Production, Staging, Development)
- Use descriptive project names for easy identification
- Document project purpose in the description field

### Agent Management

- Register agents with meaningful names indicating their purpose
- Regularly monitor agent status and investigate offline agents
- Keep API keys secure and rotate periodically
- Configure appropriate stat types for each agent

### Report Generation

- Generate reports on a regular schedule (weekly, monthly)
- Use appropriate templates for different analysis needs
- Archive important reports for compliance
- Share reports with stakeholders for visibility

### Dashboard Usage

- Create dashboards for different teams (Operations, Development, Management)
- Use consistent time ranges for comparison
- Set up alerts for critical metrics
- Regularly review and update dashboards

---

## Troubleshooting

### Agent Not Connecting

1. Verify network connectivity to the collector server
2. Check API key is correctly configured
3. Verify firewall rules allow agent port
4. Check agent logs for error messages
5. Restart the agent service

### Missing Statistics

1. Verify agent is online in the UI
2. Check stat types are enabled for the agent
3. Verify agent has appropriate permissions
4. Check system resources are available
5. Review agent configuration

### Report Generation Failures

1. Verify project has data available
2. Check sufficient disk space for report
3. Verify selected template is available
4. Check system logs for errors
5. Try with a different template

---

## API Integration

The platform provides tRPC APIs for programmatic access:

### Authentication

All API calls require a valid session cookie obtained through OAuth.

### Available Endpoints

- `projects.list()` - List all projects
- `projects.create()` - Create new project
- `agents.list()` - List agents for a project
- `agents.create()` - Register new agent
- `stats.submit()` - Submit statistics (agent)
- `stats.get()` - Retrieve statistics
- `reports.generate()` - Generate report
- `dashboards.list()` - List dashboards

---

## Support and Feedback

For issues, feature requests, or feedback:

1. Check this user guide for solutions
2. Review system logs for error details
3. Contact system administrator
4. Submit feedback through the application

---

## Version Information

- **Application Version:** 1.0.0
- **Last Updated:** December 2025
- **Supported Browsers:** Chrome, Firefox, Safari, Edge (latest versions)
- **Minimum Requirements:** 2GB RAM, 1GB disk space

---

## License and Terms

This software is provided under the MIT License. See LICENSE file for details.
