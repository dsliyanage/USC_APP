# Universal Stat Collector - API Documentation

**Document Version:** 1.0  
**Date:** December 2025  
**Author:** Manus AI

---

## 1. Overview

This document describes the API protocols and endpoints for communication between stat collector agents and the main service. The API supports both HTTP/REST for request-response patterns and WebSocket for real-time bidirectional communication.

---

## 2. Authentication

### 2.1 Agent Authentication

Agents authenticate using API keys issued during registration.

**Header:**
```
Authorization: Bearer {API_KEY}
```

**Example:**
```
GET /api/agent/status HTTP/1.1
Host: monitor.example.com
Authorization: Bearer agent-key-abc123xyz789
```

### 2.2 Web UI Authentication

Web UI uses OAuth 2.0 via Manus for user authentication. Session tokens are stored in secure cookies.

---

## 3. HTTP API Endpoints

### 3.1 Agent Registration

**Endpoint:** `POST /api/agent/register`

**Description:** Register a new agent with the main service.

**Request Body:**
```json
{
  "name": "production-java-01",
  "type": "java",
  "hostname": "prod-server-01.example.com",
  "ipAddress": "192.168.1.100",
  "port": 9090,
  "version": "1.0.0",
  "capabilities": [
    "jmap",
    "jstat",
    "heap_dump",
    "gc_logs"
  ]
}
```

**Response (201 Created):**
```json
{
  "agentId": "agent-001",
  "apiKey": "agent-key-abc123xyz789",
  "status": "registered",
  "message": "Agent registered successfully"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid request body
- `409 Conflict` - Agent already registered
- `500 Internal Server Error` - Server error

---

### 3.2 Agent Heartbeat

**Endpoint:** `POST /api/agent/{agentId}/heartbeat`

**Description:** Send periodic heartbeat to indicate agent is alive.

**Request Body:**
```json
{
  "status": "online",
  "cpuUsage": 45.2,
  "memoryUsage": 62.5,
  "uptime": 86400000
}
```

**Response (200 OK):**
```json
{
  "status": "received",
  "nextCheckIn": 60000
}
```

---

### 3.3 Stat Collection Request

**Endpoint:** `GET /api/agent/{agentId}/collect`

**Description:** Request agent to collect specific statistics.

**Query Parameters:**
- `statTypes` (array) - Stat types to collect (comma-separated)
- `timeout` (number) - Timeout in milliseconds (default: 30000)

**Example:**
```
GET /api/agent/agent-001/collect?statTypes=heap_memory,gc_time,thread_count&timeout=30000
```

**Response (200 OK):**
```json
{
  "collectionId": "col-12345",
  "agentId": "agent-001",
  "timestamp": 1703251200000,
  "stats": [
    {
      "type": "heap_memory",
      "value": 2048,
      "unit": "MB",
      "metadata": {
        "max": 4096,
        "used": 2048,
        "committed": 3072
      }
    },
    {
      "type": "gc_time",
      "value": 125,
      "unit": "ms",
      "metadata": {
        "collections": 5,
        "type": "G1GC"
      }
    },
    {
      "type": "thread_count",
      "value": 42,
      "unit": "count",
      "metadata": {
        "daemon": 38,
        "live": 42
      }
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request` - Invalid stat types
- `404 Not Found` - Agent not found
- `408 Request Timeout` - Collection timeout
- `500 Internal Server Error` - Collection error

---

### 3.4 Submit Collected Stats

**Endpoint:** `POST /api/agent/{agentId}/stats`

**Description:** Submit collected statistics to the main service.

**Request Body:**
```json
{
  "collectionId": "col-12345",
  "timestamp": 1703251200000,
  "stats": [
    {
      "type": "heap_memory",
      "value": 2048,
      "unit": "MB",
      "metadata": {
        "max": 4096,
        "used": 2048,
        "committed": 3072
      }
    },
    {
      "type": "cpu_usage",
      "value": 45.2,
      "unit": "%",
      "metadata": {
        "cores": 8,
        "systemCpu": 12.5,
        "processCpu": 45.2
      }
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "status": "stored",
  "recordsStored": 2,
  "message": "Stats stored successfully"
}
```

---

### 3.5 Agent Configuration Update

**Endpoint:** `GET /api/agent/{agentId}/config`

**Description:** Get current agent configuration.

**Response (200 OK):**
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
      "parseFormat": "jmap",
      "enabled": true
    }
  ],
  "customScripts": []
}
```

---

### 3.6 Agent Status

**Endpoint:** `GET /api/agent/{agentId}/status`

**Description:** Get current agent status.

**Response (200 OK):**
```json
{
  "agentId": "agent-001",
  "status": "online",
  "lastHeartbeat": 1703251200000,
  "uptime": 86400000,
  "version": "1.0.0",
  "capabilities": [
    "jmap",
    "jstat",
    "heap_dump",
    "gc_logs"
  ],
  "recentErrors": []
}
```

---

## 4. WebSocket API

### 4.1 Connection

**Endpoint:** `ws://monitor.example.com/api/ws`

**Headers:**
```
Authorization: Bearer {API_KEY}
```

**Connection Message:**
```json
{
  "type": "connect",
  "agentId": "agent-001",
  "version": "1.0.0"
}
```

**Response:**
```json
{
  "type": "connected",
  "status": "ok",
  "message": "Connected to main service"
}
```

---

### 4.2 Real-Time Stat Streaming

**Message Type:** `stat_update`

**Description:** Stream real-time stat updates from agent to server.

**Message:**
```json
{
  "type": "stat_update",
  "agentId": "agent-001",
  "timestamp": 1703251200000,
  "stat": {
    "type": "heap_memory",
    "value": 2048,
    "unit": "MB",
    "metadata": {
      "max": 4096,
      "used": 2048
    }
  }
}
```

---

### 4.3 Agent Status Update

**Message Type:** `status_update`

**Description:** Notify server of agent status changes.

**Message:**
```json
{
  "type": "status_update",
  "agentId": "agent-001",
  "status": "online",
  "timestamp": 1703251200000,
  "details": {
    "cpuUsage": 45.2,
    "memoryUsage": 62.5,
    "uptime": 86400000
  }
}
```

---

### 4.4 Error Notification

**Message Type:** `error`

**Description:** Notify server of errors in stat collection.

**Message:**
```json
{
  "type": "error",
  "agentId": "agent-001",
  "timestamp": 1703251200000,
  "errorCode": "COLLECTION_TIMEOUT",
  "message": "Stat collection timeout after 30 seconds",
  "statType": "heap_dump"
}
```

---

## 5. tRPC API (Web UI)

### 5.1 Authentication

**Procedure:** `auth.me`

**Description:** Get current user information.

**Response:**
```typescript
{
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}
```

---

### 5.2 Projects

**Procedure:** `projects.list`

**Description:** List all projects accessible to current user.

**Response:**
```typescript
[
  {
    id: number;
    name: string;
    description: string | null;
    ownerId: number;
    status: 'active' | 'archived' | 'deleted';
    createdAt: Date;
    updatedAt: Date;
  }
]
```

**Procedure:** `projects.create`

**Input:**
```typescript
{
  name: string;
  description?: string;
}
```

**Procedure:** `projects.getById`

**Input:**
```typescript
{
  projectId: number;
}
```

**Procedure:** `projects.update`

**Input:**
```typescript
{
  projectId: number;
  name?: string;
  description?: string;
}
```

**Procedure:** `projects.delete`

**Input:**
```typescript
{
  projectId: number;
}
```

---

### 5.3 Agents

**Procedure:** `agents.list`

**Input:**
```typescript
{
  projectId: number;
}
```

**Response:**
```typescript
[
  {
    id: number;
    projectId: number;
    name: string;
    type: 'java' | 'linux' | 'python' | 'custom';
    status: 'online' | 'offline' | 'error';
    hostname: string | null;
    ipAddress: string | null;
    port: number | null;
    version: string | null;
    lastHeartbeat: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }
]
```

**Procedure:** `agents.collect`

**Input:**
```typescript
{
  agentId: number;
  statTypes: string[];
}
```

**Response:**
```typescript
{
  collectionId: string;
  stats: Array<{
    type: string;
    value: number | string;
    unit: string;
    metadata: Record<string, unknown>;
  }>;
}
```

---

### 5.4 Stats

**Procedure:** `stats.getHistory`

**Input:**
```typescript
{
  projectId: number;
  agentId?: number;
  statTypeId?: number;
  startTime: number;
  endTime: number;
  limit?: number;
}
```

**Response:**
```typescript
[
  {
    id: number;
    agentId: number;
    statTypeId: number;
    value: number | null;
    stringValue: string | null;
    timestamp: number;
    metadata: Record<string, unknown> | null;
  }
]
```

---

### 5.5 Reports

**Procedure:** `reports.generate`

**Input:**
```typescript
{
  projectId: number;
  name: string;
  templateId?: number;
  format: 'pdf' | 'csv' | 'json' | 'html';
  parameters: Record<string, unknown>;
}
```

**Response:**
```typescript
{
  reportId: number;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  message: string;
}
```

**Procedure:** `reports.list`

**Input:**
```typescript
{
  projectId: number;
}
```

**Procedure:** `reports.getById`

**Input:**
```typescript
{
  reportId: number;
}
```

---

### 5.6 Dashboards

**Procedure:** `dashboards.create`

**Input:**
```typescript
{
  projectId: number;
  name: string;
  description?: string;
  layout: Record<string, unknown>;
}
```

**Procedure:** `dashboards.list`

**Input:**
```typescript
{
  projectId: number;
}
```

**Procedure:** `dashboards.update`

**Input:**
```typescript
{
  dashboardId: number;
  name?: string;
  description?: string;
  layout?: Record<string, unknown>;
}
```

---

## 6. Error Handling

### 6.1 HTTP Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Missing or invalid authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 408 | Request Timeout - Operation timeout |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error - Server error |
| 503 | Service Unavailable - Service temporarily unavailable |

### 6.2 Error Response Format

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Invalid stat types provided",
    "details": {
      "invalidTypes": ["unknown_stat"]
    }
  }
}
```

---

## 7. Rate Limiting

### 7.1 Agent API Rate Limits

- Heartbeat: 1 per minute per agent
- Stat submission: 10 per minute per agent
- Configuration updates: 1 per hour per agent

### 7.2 Web UI Rate Limits

- API requests: 100 per minute per user
- Report generation: 10 per hour per user
- File uploads: 5 per hour per user

---

## 8. Webhooks (Future)

### 8.1 Report Completion Webhook

**Event:** `report.completed`

**Payload:**
```json
{
  "event": "report.completed",
  "reportId": 123,
  "projectId": 456,
  "name": "Monthly Report",
  "format": "pdf",
  "contentUrl": "https://s3.example.com/reports/monthly-report.pdf",
  "completedAt": "2023-12-21T10:30:00Z"
}
```

---

## 9. Examples

### 9.1 Java Agent Registration and Stat Collection

```bash
# 1. Register agent
curl -X POST http://localhost:3000/api/agent/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "production-java-01",
    "type": "java",
    "hostname": "prod-server-01",
    "port": 9090,
    "version": "1.0.0",
    "capabilities": ["jmap", "jstat", "heap_dump"]
  }'

# Response: {"agentId": "agent-001", "apiKey": "abc123xyz789"}

# 2. Send heartbeat
curl -X POST http://localhost:3000/api/agent/agent-001/heartbeat \
  -H "Authorization: Bearer abc123xyz789" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "online",
    "cpuUsage": 45.2,
    "memoryUsage": 62.5,
    "uptime": 86400000
  }'

# 3. Collect stats
curl -X GET "http://localhost:3000/api/agent/agent-001/collect?statTypes=heap_memory,gc_time" \
  -H "Authorization: Bearer abc123xyz789"

# 4. Submit stats
curl -X POST http://localhost:3000/api/agent/agent-001/stats \
  -H "Authorization: Bearer abc123xyz789" \
  -H "Content-Type: application/json" \
  -d '{
    "collectionId": "col-12345",
    "timestamp": 1703251200000,
    "stats": [
      {
        "type": "heap_memory",
        "value": 2048,
        "unit": "MB",
        "metadata": {"max": 4096}
      }
    ]
  }'
```

---

## 10. Versioning

### 10.1 API Versioning Strategy

- Current version: v1
- Backward compatibility maintained for 2 major versions
- Deprecation warnings provided 6 months in advance

### 10.2 Version Header

```
X-API-Version: 1.0
```

---

## Conclusion

This API documentation provides comprehensive coverage of the agent-server communication protocols. The API supports both synchronous HTTP requests and asynchronous WebSocket updates, allowing for flexible integration patterns. The tRPC API provides type-safe communication for the Web UI with automatic client generation.

For questions or clarifications, please refer to the project documentation or contact the development team.
