# Universal Stat Collector - Database Schema Design

**Document Version:** 1.0  
**Date:** December 2025  
**Author:** Manus AI

---

## 1. Schema Overview

The database schema is designed to support multi-project monitoring with role-based access control, flexible stat collection, report generation, and addon extensibility. The schema uses MySQL 8.0+ with support for time-series data optimization.

---

## 2. Core Tables

### 2.1 users

Stores user accounts and authentication information.

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  openId VARCHAR(64) NOT NULL UNIQUE,
  name TEXT,
  email VARCHAR(320),
  loginMethod VARCHAR(64),
  role ENUM('user', 'admin') DEFAULT 'user' NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  
  INDEX idx_openId (openId),
  INDEX idx_role (role)
);
```

**Columns:**
- `id` - Unique user identifier
- `openId` - Manus OAuth identifier (unique per user)
- `name` - User's full name
- `email` - User's email address
- `loginMethod` - Authentication method (manus, ldap, etc.)
- `role` - System-wide role (user or admin)
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp
- `lastSignedIn` - Last login timestamp

---

### 2.2 projects

Stores monitoring projects with metadata.

```sql
CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  ownerId INT NOT NULL,
  status ENUM('active', 'archived', 'deleted') DEFAULT 'active' NOT NULL,
  config JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ownerId (ownerId),
  INDEX idx_status (status),
  INDEX idx_createdAt (createdAt)
);
```

**Columns:**
- `id` - Unique project identifier
- `name` - Project name
- `description` - Project description
- `ownerId` - User who created the project
- `status` - Project status (active, archived, deleted)
- `config` - Project configuration (JSON)
- `createdAt` - Project creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.3 project_members

Manages project-level access control and user roles.

```sql
CREATE TABLE project_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  userId INT NOT NULL,
  role ENUM('admin', 'editor', 'viewer') NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_project_user (projectId, userId),
  INDEX idx_projectId (projectId),
  INDEX idx_userId (userId),
  INDEX idx_role (role)
);
```

**Columns:**
- `id` - Unique membership identifier
- `projectId` - Associated project
- `userId` - Associated user
- `role` - User's role in the project (admin, editor, viewer)
- `createdAt` - Membership creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.4 agents

Stores stat collector agent information.

```sql
CREATE TABLE agents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('java', 'linux', 'python', 'custom') NOT NULL,
  status ENUM('online', 'offline', 'error') DEFAULT 'offline' NOT NULL,
  apiKey VARCHAR(255) NOT NULL UNIQUE,
  hostname VARCHAR(255),
  ipAddress VARCHAR(45),
  port INT,
  version VARCHAR(50),
  lastHeartbeat TIMESTAMP,
  config JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_status (status),
  INDEX idx_lastHeartbeat (lastHeartbeat),
  INDEX idx_apiKey (apiKey)
);
```

**Columns:**
- `id` - Unique agent identifier
- `projectId` - Associated project
- `name` - Agent name/label
- `type` - Agent type (java, linux, python, custom)
- `status` - Current agent status
- `apiKey` - Authentication key for agent
- `hostname` - Hostname of monitored system
- `ipAddress` - IP address of monitored system
- `port` - Agent listening port
- `version` - Agent software version
- `lastHeartbeat` - Last heartbeat timestamp
- `config` - Agent configuration (JSON)
- `createdAt` - Agent registration timestamp
- `updatedAt` - Last update timestamp

---

### 2.5 stat_types

Defines available stat types for agents.

```sql
CREATE TABLE stat_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  agentId INT,
  name VARCHAR(255) NOT NULL,
  displayName VARCHAR(255),
  unit VARCHAR(50),
  description TEXT,
  dataType ENUM('numeric', 'string', 'boolean', 'json') DEFAULT 'numeric' NOT NULL,
  collectionInterval INT DEFAULT 60,
  isBuiltIn BOOLEAN DEFAULT FALSE,
  config JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_agentId (agentId),
  INDEX idx_name (name)
);
```

**Columns:**
- `id` - Unique stat type identifier
- `projectId` - Associated project
- `agentId` - Associated agent (NULL for project-wide types)
- `name` - Stat type name (e.g., heap_memory, cpu_usage)
- `displayName` - Human-readable name
- `unit` - Unit of measurement (MB, %, ms, etc.)
- `description` - Stat type description
- `dataType` - Type of collected data
- `collectionInterval` - Default collection interval in seconds
- `isBuiltIn` - Whether this is a built-in stat type
- `config` - Type-specific configuration (JSON)
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.6 stats

Stores collected statistics (time-series data).

```sql
CREATE TABLE stats (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  agentId INT NOT NULL,
  statTypeId INT NOT NULL,
  value DECIMAL(20, 4),
  stringValue TEXT,
  jsonValue JSON,
  timestamp BIGINT NOT NULL,
  metadata JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,
  FOREIGN KEY (statTypeId) REFERENCES stat_types(id) ON DELETE CASCADE,
  INDEX idx_projectId_timestamp (projectId, timestamp DESC),
  INDEX idx_agentId_timestamp (agentId, timestamp DESC),
  INDEX idx_statTypeId_timestamp (statTypeId, timestamp DESC),
  INDEX idx_timestamp (timestamp DESC)
);
```

**Columns:**
- `id` - Unique stat record identifier
- `projectId` - Associated project
- `agentId` - Agent that collected the stat
- `statTypeId` - Type of stat
- `value` - Numeric value
- `stringValue` - String value
- `jsonValue` - JSON value
- `timestamp` - Unix timestamp (milliseconds) of stat collection
- `metadata` - Additional metadata (JSON)
- `createdAt` - Database insertion timestamp

**Partitioning Strategy:** Partition by month on `timestamp` for performance optimization with large datasets.

---

### 2.7 reports

Stores generated reports.

```sql
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  templateId INT,
  status ENUM('pending', 'generating', 'completed', 'failed') DEFAULT 'pending' NOT NULL,
  format ENUM('pdf', 'csv', 'json', 'html') DEFAULT 'pdf' NOT NULL,
  contentKey VARCHAR(255),
  contentUrl TEXT,
  parameters JSON,
  aiAnalysis TEXT,
  generatedAt TIMESTAMP,
  createdBy INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (templateId) REFERENCES report_templates(id) ON DELETE SET NULL,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_status (status),
  INDEX idx_createdAt (createdAt DESC),
  INDEX idx_createdBy (createdBy)
);
```

**Columns:**
- `id` - Unique report identifier
- `projectId` - Associated project
- `name` - Report name
- `description` - Report description
- `templateId` - Report template used
- `status` - Report generation status
- `format` - Report output format
- `contentKey` - S3 key for report content
- `contentUrl` - Public URL for report content
- `parameters` - Report generation parameters (JSON)
- `aiAnalysis` - AI-generated analysis (optional)
- `generatedAt` - Report generation completion timestamp
- `createdBy` - User who requested the report
- `createdAt` - Report creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.8 report_templates

Stores report templates.

```sql
CREATE TABLE report_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  structure JSON NOT NULL,
  isBuiltIn BOOLEAN DEFAULT FALSE,
  createdBy INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_isBuiltIn (isBuiltIn)
);
```

**Columns:**
- `id` - Unique template identifier
- `projectId` - Associated project
- `name` - Template name
- `description` - Template description
- `structure` - Template structure definition (JSON)
- `isBuiltIn` - Whether this is a built-in template
- `createdBy` - User who created the template
- `createdAt` - Template creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.9 dashboards

Stores custom dashboards.

```sql
CREATE TABLE dashboards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  layout JSON NOT NULL,
  isPublic BOOLEAN DEFAULT FALSE,
  createdBy INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_createdBy (createdBy)
);
```

**Columns:**
- `id` - Unique dashboard identifier
- `projectId` - Associated project
- `name` - Dashboard name
- `description` - Dashboard description
- `layout` - Dashboard layout and chart configuration (JSON)
- `isPublic` - Whether dashboard is publicly accessible
- `createdBy` - User who created the dashboard
- `createdAt` - Dashboard creation timestamp
- `updatedAt` - Last update timestamp

---

### 2.10 addons

Stores installed addons.

```sql
CREATE TABLE addons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  version VARCHAR(50) NOT NULL,
  type ENUM('stat_collector', 'analyzer', 'exporter', 'ui_extension') NOT NULL,
  status ENUM('active', 'inactive', 'error') DEFAULT 'active' NOT NULL,
  packageKey VARCHAR(255),
  config JSON,
  metadata JSON,
  installedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_type (type),
  INDEX idx_status (status),
  UNIQUE KEY unique_addon (projectId, name)
);
```

**Columns:**
- `id` - Unique addon identifier
- `projectId` - Associated project
- `name` - Addon name
- `version` - Addon version
- `type` - Addon type
- `status` - Addon status
- `packageKey` - S3 key for addon package
- `config` - Addon configuration (JSON)
- `metadata` - Addon metadata (JSON)
- `installedAt` - Installation timestamp
- `updatedAt` - Last update timestamp

---

### 2.11 addon_stats

Stores stats collected by addons.

```sql
CREATE TABLE addon_stats (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  addonId INT NOT NULL,
  agentId INT NOT NULL,
  statTypeId INT NOT NULL,
  value DECIMAL(20, 4),
  stringValue TEXT,
  jsonValue JSON,
  timestamp BIGINT NOT NULL,
  metadata JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (addonId) REFERENCES addons(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE CASCADE,
  FOREIGN KEY (statTypeId) REFERENCES stat_types(id) ON DELETE CASCADE,
  INDEX idx_projectId_timestamp (projectId, timestamp DESC),
  INDEX idx_addonId_timestamp (addonId, timestamp DESC),
  INDEX idx_agentId_timestamp (agentId, timestamp DESC),
  INDEX idx_timestamp (timestamp DESC)
);
```

**Columns:**
- `id` - Unique record identifier
- `projectId` - Associated project
- `addonId` - Addon that collected the stat
- `agentId` - Agent that collected the stat
- `statTypeId` - Type of stat
- `value` - Numeric value
- `stringValue` - String value
- `jsonValue` - JSON value
- `timestamp` - Unix timestamp (milliseconds)
- `metadata` - Additional metadata (JSON)
- `createdAt` - Database insertion timestamp

---

### 2.12 uploaded_files

Stores information about manually uploaded stat files.

```sql
CREATE TABLE uploaded_files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT NOT NULL,
  agentId INT,
  filename VARCHAR(255) NOT NULL,
  fileKey VARCHAR(255) NOT NULL,
  fileSize INT,
  fileType VARCHAR(50),
  status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending' NOT NULL,
  parsedStats INT DEFAULT 0,
  errorMessage TEXT,
  uploadedBy INT NOT NULL,
  uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  processedAt TIMESTAMP,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (agentId) REFERENCES agents(id) ON DELETE SET NULL,
  FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_status (status),
  INDEX idx_uploadedAt (uploadedAt DESC)
);
```

**Columns:**
- `id` - Unique file identifier
- `projectId` - Associated project
- `agentId` - Associated agent (optional)
- `filename` - Original filename
- `fileKey` - S3 key for file content
- `fileSize` - File size in bytes
- `fileType` - File type/format
- `status` - Processing status
- `parsedStats` - Number of stats parsed from file
- `errorMessage` - Error message if processing failed
- `uploadedBy` - User who uploaded the file
- `uploadedAt` - Upload timestamp
- `processedAt` - Processing completion timestamp

---

### 2.13 audit_logs

Stores audit trail of important actions.

```sql
CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  projectId INT,
  userId INT NOT NULL,
  action VARCHAR(255) NOT NULL,
  resourceType VARCHAR(100),
  resourceId INT,
  details JSON,
  ipAddress VARCHAR(45),
  userAgent TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_projectId (projectId),
  INDEX idx_userId (userId),
  INDEX idx_action (action),
  INDEX idx_createdAt (createdAt DESC)
);
```

**Columns:**
- `id` - Unique log entry identifier
- `projectId` - Associated project (optional)
- `userId` - User who performed the action
- `action` - Action name (e.g., "agent_registered", "report_generated")
- `resourceType` - Type of resource affected
- `resourceId` - ID of resource affected
- `details` - Additional details (JSON)
- `ipAddress` - IP address of request
- `userAgent` - User agent string
- `createdAt` - Action timestamp

---

## 3. Indexes and Performance

### 3.1 Primary Indexes

- All tables have primary key indexes on `id`
- Foreign key indexes for referential integrity
- Composite indexes for common query patterns

### 3.2 Time-Series Optimization

- Indexes on `timestamp` for efficient range queries
- Composite indexes on `(projectId, timestamp)` for project-specific queries
- Partitioning on `timestamp` for large stats tables

### 3.3 Query Optimization

- Indexes on frequently filtered columns (status, role, type)
- Indexes on commonly sorted columns (createdAt, lastHeartbeat)
- Covering indexes for common read patterns

---

## 4. Data Relationships

### 4.1 User-Project Relationships

```
users (1) ──── (many) projects
  │
  └──── (many) project_members ──── (many) projects
  │
  └──── (many) reports
  │
  └──── (many) dashboards
  │
  └──── (many) audit_logs
```

### 4.2 Project-Agent Relationships

```
projects (1) ──── (many) agents
  │
  └──── (many) stat_types
  │
  └──── (many) stats
  │
  └──── (many) addons
```

### 4.3 Agent-Stat Relationships

```
agents (1) ──── (many) stat_types
  │
  └──── (many) stats
  │
  └──── (many) addon_stats
```

---

## 5. JSON Schema Examples

### 5.1 Agent Config

```json
{
  "collectionInterval": 60,
  "retryPolicy": {
    "maxRetries": 3,
    "backoffMultiplier": 2
  },
  "scripts": [
    {
      "name": "jmap_heap",
      "command": "jmap -heap {pid}",
      "parseFormat": "jmap"
    }
  ],
  "customScripts": [
    {
      "name": "custom_metric",
      "command": "/opt/scripts/custom.sh",
      "parseFormat": "json"
    }
  ]
}
```

### 5.2 Report Template Structure

```json
{
  "title": "Monthly Performance Report",
  "sections": [
    {
      "type": "summary",
      "title": "Executive Summary",
      "metrics": ["avg_cpu", "avg_memory", "error_rate"]
    },
    {
      "type": "chart",
      "title": "CPU Usage Over Time",
      "statType": "cpu_usage",
      "chartType": "line"
    },
    {
      "type": "table",
      "title": "Top 10 Memory Consumers",
      "statType": "process_memory",
      "limit": 10
    }
  ]
}
```

### 5.3 Dashboard Layout

```json
{
  "gridSize": 12,
  "charts": [
    {
      "id": "chart-1",
      "title": "CPU Usage",
      "statTypeId": 1,
      "chartType": "line",
      "position": {"x": 0, "y": 0, "width": 6, "height": 4},
      "timeRange": "1h"
    },
    {
      "id": "chart-2",
      "title": "Memory Usage",
      "statTypeId": 2,
      "chartType": "area",
      "position": {"x": 6, "y": 0, "width": 6, "height": 4},
      "timeRange": "1h"
    }
  ]
}
```

---

## 6. Migration Strategy

### 6.1 Initial Setup

1. Create all core tables (users, projects, agents, stats)
2. Create indexes for performance
3. Create audit logging tables
4. Seed built-in stat types and report templates

### 6.2 Addon Support

When an addon is installed:
1. Register addon in `addons` table
2. Create addon-specific stat types in `stat_types` table
3. Create addon-specific tables if needed (via addon package)
4. Update project configuration

### 6.3 Data Retention

- Keep stats data for 12 months (configurable)
- Archive old reports to S3
- Maintain audit logs for 2 years
- Automatic cleanup of old data via scheduled jobs

---

## 7. Backup and Recovery

### 7.1 Backup Strategy

- Daily full database backups
- Hourly incremental backups
- Point-in-time recovery capability
- Backup retention: 30 days

### 7.2 Recovery Procedures

- Automated backup verification
- Test recovery procedures monthly
- Document recovery time objectives (RTO) and recovery point objectives (RPO)

---

## Conclusion

This database schema provides a solid foundation for the Universal Stat Collector platform. The design supports multi-project management, flexible stat collection, role-based access control, and addon extensibility. The schema is optimized for time-series data and includes comprehensive audit logging for compliance and troubleshooting.

The use of JSON columns for configuration and metadata provides flexibility for future enhancements without requiring schema changes. Partitioning and indexing strategies ensure good performance even with millions of stat records.
