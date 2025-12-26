# Universal Stat Collector - Tech Stack & Architecture Proposal

**Document Version:** 1.0  
**Date:** December 2025  
**Author:** Manus AI

---

## Executive Summary

The Universal Stat Collector is an enterprise-grade monitoring platform designed to collect, analyze, and report statistics from diverse application environments. This document outlines the recommended technology stack, system architecture, and design principles for building a scalable, maintainable, and extensible monitoring solution.

---

## 1. Technology Stack Overview

### 1.1 Backend Architecture

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| **Runtime** | Node.js 22+ (TypeScript) | Type-safe development, single language for frontend/backend, excellent async/concurrent performance for agent communication |
| **API Framework** | Express 4 + tRPC 11 | Type-safe RPC with automatic client generation, built-in serialization support for complex data types |
| **Database** | MySQL 8.0+ / TiDB | Proven relational database with excellent performance for time-series data, strong ACID guarantees, good for multi-tenancy |
| **ORM** | Drizzle ORM | Type-safe schema definition, zero-runtime overhead, excellent migration support |
| **Real-time Communication** | WebSocket (Socket.io optional) | Bidirectional communication for agent status updates and live stat streaming |
| **Job Scheduling** | Node-cron or Bull Queue | Scheduled stat collection, report generation, addon updates |
| **Authentication** | Manus OAuth + JWT | Secure user authentication with role-based access control |
| **File Storage** | AWS S3 (or S3-compatible) | Scalable storage for reports, stat files, addon packages, heap dumps |
| **LLM Integration** | Manus Built-in LLM API | AI-powered report analysis and insights generation |

### 1.2 Frontend Architecture

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| **Framework** | React 19 | Modern component model with excellent ecosystem |
| **Styling** | Tailwind CSS 4 | Utility-first CSS for rapid UI development and consistency |
| **UI Components** | shadcn/ui | Accessible, customizable components built on Radix UI |
| **State Management** | React Query (TanStack) | Automatic server state management, caching, synchronization |
| **RPC Client** | tRPC React | Type-safe API client with automatic types from backend |
| **Routing** | Wouter | Lightweight client-side routing |
| **Charts & Visualization** | Recharts | React-native charting library with excellent performance |
| **Forms** | React Hook Form + Zod | Lightweight form management with schema validation |
| **Icons** | Lucide React | Comprehensive icon library |
| **Markdown Rendering** | Streamdown | Streaming markdown support for AI-generated content |

### 1.3 Agent Architecture

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| **Language** | Node.js / Python / Go (modular) | Multi-language support for different stat collection scenarios |
| **Primary Agent** | Node.js + TypeScript | Consistent with main service, easy deployment and updates |
| **Stat Collection Libraries** | jstat, jmap (Java), psutil (Python) | Native libraries for system and application metrics |
| **Communication** | HTTP/HTTPS + WebSocket | Secure communication with main service, bidirectional updates |
| **Configuration** | YAML/JSON files | Human-readable configuration with version control support |

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Web UI (React)                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Dashboard │ Projects │ Stats │ Reports │ Addons │ Admin  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ tRPC + WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Main Service (Node.js)                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Auth │ Projects │ Agents │ Stats │ Reports │ Addons     │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ WebSocket Server │ Job Scheduler │ LLM Integration      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ HTTP/WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Stat Collector Agents                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Agent 1 │ Agent 2 │ Agent 3 │ ... │ Agent N             │  │
│  │ (Java)  │ (Linux) │ (Python)│     │ (Custom)            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ Direct Connection
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Remote Servers / Applications                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Java Apps │ Linux Servers │ Python Services │ Custom    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

**Real-time Stat Collection:**
1. Main service schedules stat collection via agent
2. Agent executes collection scripts (jmap, jstat, custom scripts)
3. Agent sends collected stats to main service via HTTP/WebSocket
4. Main service stores stats in database and broadcasts to connected clients
5. Web UI receives updates in real-time and renders visualizations

**Report Generation:**
1. User requests report generation from Web UI
2. Main service queries historical stats from database
3. Report template is applied to generate formatted report
4. Report is stored in S3 and database
5. Optional: LLM analyzes report and generates AI insights
6. Report is available for download/viewing in Web UI

**Addon System:**
1. User installs addon from Web UI
2. Main service downloads addon package from S3
3. Addon is extracted and registered in database
4. Addon-specific database schema is applied
5. Addon UI components are loaded dynamically
6. Addon stat collectors are integrated into collection pipeline

---

## 3. Database Schema Design

### 3.1 Core Tables

**users** - User accounts and authentication
- id (PK), openId (unique), name, email, role (admin/user), createdAt, updatedAt

**projects** - Multi-project management
- id (PK), name, description, ownerId (FK), createdAt, updatedAt

**project_members** - Project-level access control
- id (PK), projectId (FK), userId (FK), role (admin/viewer/editor), createdAt

**agents** - Stat collector agents
- id (PK), projectId (FK), name, type (java/linux/python/custom), status, lastHeartbeat, config (JSON), createdAt, updatedAt

**stats** - Collected statistics
- id (PK), agentId (FK), type (cpu/memory/heap/etc), value (numeric), timestamp, metadata (JSON)

**stat_types** - Supported stat types per agent
- id (PK), agentId (FK), name, unit, description, collectionInterval

**reports** - Generated reports
- id (PK), projectId (FK), name, template, generatedAt, content (S3 key), status, createdBy (FK)

**report_templates** - Report templates
- id (PK), projectId (FK), name, structure (JSON), createdAt, updatedAt

**addons** - Installed addons
- id (PK), projectId (FK), name, version, type (stat_collector/analyzer/etc), config (JSON), installed_at

**addon_stats** - Stats collected by addons
- id (PK), addonId (FK), agentId (FK), type, value, timestamp

---

## 4. Agent-Server Communication Protocol

### 4.1 Agent Registration

```json
{
  "action": "register",
  "agentId": "agent-001",
  "type": "java",
  "capabilities": ["jmap", "jstat", "heap_dump", "gc_logs"],
  "version": "1.0.0",
  "hostname": "production-server-01"
}
```

### 4.2 Stat Collection Request

```json
{
  "action": "collect",
  "collectionId": "col-12345",
  "statTypes": ["heap_memory", "gc_time", "thread_count"],
  "timeout": 30000
}
```

### 4.3 Stat Data Response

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
      "metadata": {"max": 4096}
    },
    {
      "type": "gc_time",
      "value": 125,
      "unit": "ms",
      "metadata": {"collections": 5}
    }
  ]
}
```

---

## 5. Role-Based Access Control (RBAC)

### 5.1 Role Hierarchy

| Role | Scope | Permissions |
|------|-------|-------------|
| **Admin** | System-wide | All operations, user management, addon management, system settings |
| **Project Admin** | Project | Project settings, agent management, user access, report generation |
| **Project Editor** | Project | View stats, create reports, configure agents, view dashboards |
| **Project Viewer** | Project | View stats, view reports, view dashboards (read-only) |
| **User** | System | Create projects, manage own projects |

### 5.2 Access Control Implementation

- Database-level: `project_members` table tracks user-project relationships and roles
- API-level: tRPC procedures check `ctx.user.role` and project membership
- UI-level: Navigation and features hidden based on user role

---

## 6. Addon System Architecture

### 6.1 Addon Types

**Stat Collectors** - Extend stat collection capabilities
- Python stats collector addon
- Microservices monitoring addon
- Custom application stats addon

**Analyzers** - Extend analysis capabilities
- Performance analyzer addon
- Anomaly detection addon
- Custom analysis addon

**Exporters** - Extend export capabilities
- Prometheus exporter addon
- Grafana integration addon
- Custom exporter addon

### 6.2 Addon Lifecycle

1. **Discovery** - Addon registry lists available addons
2. **Installation** - User selects addon, system downloads and installs
3. **Configuration** - User configures addon settings
4. **Activation** - Addon becomes active in stat collection pipeline
5. **Update** - System checks for addon updates and applies them
6. **Uninstall** - User removes addon, system cleans up data and config

### 6.3 Addon Integration Points

- Database schema extensions via migrations
- UI component registration for addon-specific pages
- Stat type registration for addon-collected metrics
- Report template extensions
- Custom script execution

---

## 7. Deployment Architecture

### 7.1 Main Service Deployment

**Docker Container:**
- Base: Node.js 22 Alpine
- Includes: Express, tRPC, Drizzle, Socket.io
- Exposed ports: 3000 (HTTP), 3001 (WebSocket)
- Environment variables: DATABASE_URL, JWT_SECRET, S3_BUCKET, LLM_API_KEY

**Health Checks:**
- `/health` endpoint for liveness probe
- `/ready` endpoint for readiness probe
- Database connectivity check
- S3 connectivity check

### 7.2 Agent Deployment

**Standalone Binary:**
- Compiled Node.js executable or Python package
- Single configuration file (YAML)
- Systemd service for Linux
- Launchd service for macOS
- Windows Service for Windows

**Docker Container:**
- Lightweight agent image
- Minimal dependencies
- Auto-registration with main service

### 7.3 Scaling Considerations

- **Horizontal scaling:** Multiple main service instances behind load balancer
- **Agent distribution:** Agents connect to main service via DNS/load balancer
- **Database:** Connection pooling, read replicas for reporting
- **File storage:** S3 for unlimited scalability
- **Real-time updates:** WebSocket load balancing via sticky sessions or Redis pub/sub

---

## 8. Security Considerations

### 8.1 Authentication & Authorization

- OAuth 2.0 via Manus for user authentication
- JWT tokens for API authentication
- Role-based access control at database and API levels
- Project-level isolation for multi-tenancy

### 8.2 Data Protection

- HTTPS/TLS for all network communication
- Encryption at rest for sensitive data (passwords, API keys)
- S3 encryption for stored files
- Database encryption for sensitive columns

### 8.3 Agent Security

- Agent authentication via API keys
- TLS certificate validation
- Rate limiting for agent requests
- Audit logging for all agent actions

### 8.4 API Security

- CORS configuration for frontend domain
- Rate limiting per user/IP
- Input validation and sanitization
- SQL injection prevention via ORM
- XSS protection via React

---

## 9. Performance Optimization

### 9.1 Database Optimization

- Indexes on frequently queried columns (agentId, timestamp, projectId)
- Partitioning of stats table by date for time-series data
- Connection pooling with configurable pool size
- Query optimization for large result sets

### 9.2 Frontend Optimization

- Code splitting by route
- Lazy loading of components
- Image optimization and compression
- Caching of static assets
- Service worker for offline support

### 9.3 Real-time Performance

- WebSocket connection pooling
- Message batching for high-frequency updates
- Compression of transmitted data
- Client-side aggregation of stats before display

---

## 10. Monitoring & Observability

### 10.1 Logging

- Structured logging (JSON format) for all components
- Log levels: debug, info, warn, error
- Centralized log aggregation (ELK stack or similar)
- Log retention: 30 days for debug, 90 days for errors

### 10.2 Metrics

- Application metrics: request count, response time, error rate
- System metrics: CPU, memory, disk usage
- Database metrics: query count, slow queries, connection pool usage
- Agent metrics: registration count, collection success rate, latency

### 10.3 Tracing

- Distributed tracing for request flow
- Trace sampling: 10% of requests in production
- Trace retention: 7 days

---

## 11. Development Workflow

### 11.1 Local Development

```bash
# Install dependencies
pnpm install

# Set up database
pnpm db:push

# Start dev server
pnpm dev

# Run tests
pnpm test

# Format code
pnpm format
```

### 11.2 Code Organization

- **server/routers/** - Feature-specific tRPC routers
- **server/db.ts** - Database query helpers
- **client/src/pages/** - Page-level components
- **client/src/components/** - Reusable UI components
- **drizzle/schema.ts** - Database schema definition
- **shared/** - Shared types and constants

### 11.3 Testing Strategy

- Unit tests for business logic (vitest)
- Integration tests for API endpoints
- E2E tests for critical user flows
- Load testing for agent communication

---

## 12. Implementation Phases

**Phase 1 (Foundation):** Database schema, authentication, basic project management, agent registration

**Phase 2 (Core Features):** Stat collection, real-time updates, basic dashboards, report generation

**Phase 3 (Advanced Features):** AI analysis, addon system, manual file upload, advanced visualizations

**Phase 4 (Polish & Scale):** Performance optimization, comprehensive testing, documentation, deployment automation

---

## Conclusion

This technology stack and architecture provide a solid foundation for building a scalable, maintainable, and extensible monitoring platform. The use of TypeScript across frontend and backend ensures type safety and reduces bugs. The tRPC framework provides type-safe API communication without boilerplate. The agent-server architecture allows for flexible deployment and scaling. The addon system enables future extensibility without core system modifications.

The recommended approach is to start with Phase 1 (foundation), validate the architecture with real agents and stat collection, then progressively add advanced features in subsequent phases.
