# Universal Stat Collector - Installation and Configuration Guide

**Document Version:** 1.0  
**Date:** December 2025  
**Author:** Manus AI

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Main Service Installation](#main-service-installation)
3. [Agent Installation](#agent-installation)
4. [Configuration](#configuration)
5. [Deployment](#deployment)
6. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Main Service Requirements

**Operating System:**
- Linux (Ubuntu 20.04+, CentOS 8+, Debian 11+)
- macOS (10.15+)
- Windows Server 2019+ (with WSL2 or Docker)

**Software:**
- Node.js 22.0 or higher
- MySQL 8.0+ or TiDB 6.0+
- Docker (optional, for containerized deployment)

**Hardware:**
- CPU: 2+ cores
- RAM: 4GB minimum (8GB recommended)
- Disk: 20GB minimum (depends on data retention policy)
- Network: 1Gbps connection recommended

**Network Ports:**
- 3000: HTTP API (main service)
- 3001: WebSocket (real-time updates)
- 3306: MySQL database (if running locally)

### Agent Requirements

**Operating System:**
- Linux (any distribution with systemd or init.d)
- macOS 10.15+
- Windows 7+ (with PowerShell or batch scripts)

**Software:**
- Node.js 18+ or Python 3.8+ (depending on agent implementation)
- For Java monitoring: JDK 8+ with jmap and jstat tools

**Hardware:**
- CPU: 1+ core
- RAM: 256MB minimum (512MB recommended)
- Disk: 100MB for agent installation

**Network:**
- Outbound HTTPS/WebSocket connection to main service
- Configurable port (default: 9090)

---

## Main Service Installation

### Option 1: Docker Installation (Recommended)

**Prerequisites:**
- Docker 20.10+
- Docker Compose 2.0+

**Steps:**

1. **Create docker-compose.yml:**

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: stat-collector-db
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: stat_collector
      MYSQL_USER: stat_user
      MYSQL_PASSWORD: stat_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    image: universal-stat-collector:latest
    container_name: stat-collector-app
    depends_on:
      mysql:
        condition: service_healthy
    environment:
      DATABASE_URL: mysql://stat_user:stat_password@mysql:3306/stat_collector
      NODE_ENV: production
      JWT_SECRET: your-secret-key-here
      VITE_APP_ID: your-app-id
      OAUTH_SERVER_URL: https://api.manus.im
      VITE_OAUTH_PORTAL_URL: https://manus.im/login
      OWNER_OPEN_ID: your-owner-id
      OWNER_NAME: Your Name
      BUILT_IN_FORGE_API_URL: https://api.manus.im
      BUILT_IN_FORGE_API_KEY: your-api-key
    ports:
      - "3000:3000"
      - "3001:3001"
    volumes:
      - ./logs:/app/logs
    restart: unless-stopped

volumes:
  mysql_data:
```

2. **Start services:**

```bash
docker-compose up -d
```

3. **Verify installation:**

```bash
docker-compose logs -f app
# Look for "Server running on http://localhost:3000/"
```

### Option 2: Manual Installation

**Prerequisites:**
- Node.js 22.0+ installed
- MySQL 8.0+ running and accessible

**Steps:**

1. **Clone repository:**

```bash
git clone https://github.com/yourusername/universal-stat-collector.git
cd universal-stat-collector
```

2. **Install dependencies:**

```bash
pnpm install
```

3. **Configure environment:**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up database:**

```bash
pnpm db:push
```

5. **Build application:**

```bash
pnpm build
```

6. **Start service:**

```bash
# Development
pnpm dev

# Production
pnpm start
```

7. **Verify installation:**

Open browser and navigate to `http://localhost:3000`

---

## Agent Installation

### Option 1: Node.js Agent

**Prerequisites:**
- Node.js 18+ installed
- Access to monitored system

**Steps:**

1. **Download agent:**

```bash
wget https://releases.example.com/stat-collector-agent-1.0.0.tar.gz
tar -xzf stat-collector-agent-1.0.0.tar.gz
cd stat-collector-agent
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure agent:**

```bash
cp config.example.yaml config.yaml
# Edit config.yaml
```

**config.yaml example:**

```yaml
# Agent Configuration
agent:
  name: "production-java-01"
  type: "java"
  hostname: "prod-server-01.example.com"
  port: 9090

# Main Service Connection
server:
  url: "https://monitor.example.com"
  apiKey: "agent-key-from-registration"
  heartbeatInterval: 60000  # 1 minute

# Stat Collection
collection:
  interval: 60000  # 1 minute
  timeout: 30000   # 30 seconds
  retryPolicy:
    maxRetries: 3
    backoffMultiplier: 2

# Java Monitoring (if type is 'java')
java:
  pid: 1234  # Process ID to monitor
  jmapPath: "/usr/bin/jmap"
  jstatPath: "/usr/bin/jstat"
  enableHeapDump: true
  heapDumpDir: "/var/log/stat-collector/heapdumps"

# Custom Scripts
scripts:
  - name: "custom_metric"
    command: "/opt/scripts/custom.sh"
    parseFormat: "json"
    interval: 300000  # 5 minutes
```

4. **Start agent:**

```bash
# Foreground (for testing)
npm start

# Background (production)
npm run start:daemon
```

5. **Verify agent:**

```bash
curl -X GET http://localhost:9090/health
# Expected response: {"status": "ok"}
```

### Option 2: Docker Agent

**Dockerfile example:**

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 9090

CMD ["npm", "start"]
```

**Build and run:**

```bash
docker build -t stat-collector-agent:latest .
docker run -d \
  --name stat-collector-agent \
  -e AGENT_NAME="production-java-01" \
  -e AGENT_TYPE="java" \
  -e SERVER_URL="https://monitor.example.com" \
  -e API_KEY="agent-key-from-registration" \
  -p 9090:9090 \
  stat-collector-agent:latest
```

### Option 3: Systemd Service (Linux)

**Create service file:**

```bash
sudo nano /etc/systemd/system/stat-collector-agent.service
```

**Service configuration:**

```ini
[Unit]
Description=Universal Stat Collector Agent
After=network.target

[Service]
Type=simple
User=stat-collector
WorkingDirectory=/opt/stat-collector-agent
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

**Enable and start:**

```bash
sudo systemctl daemon-reload
sudo systemctl enable stat-collector-agent
sudo systemctl start stat-collector-agent
sudo systemctl status stat-collector-agent
```

---

## Configuration

### Main Service Configuration

**Environment Variables:**

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MySQL connection string | `mysql://user:pass@localhost:3306/db` |
| `NODE_ENV` | Environment (development/production) | `production` |
| `JWT_SECRET` | Session signing secret | `your-secret-key` |
| `VITE_APP_ID` | OAuth application ID | `app-123` |
| `OAUTH_SERVER_URL` | OAuth server URL | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | OAuth login portal | `https://manus.im/login` |
| `OWNER_OPEN_ID` | Owner's OAuth ID | `user-123` |
| `OWNER_NAME` | Owner's name | `John Doe` |
| `BUILT_IN_FORGE_API_URL` | Forge API URL | `https://api.manus.im` |
| `BUILT_IN_FORGE_API_KEY` | Forge API key | `key-123` |
| `VITE_ANALYTICS_ENDPOINT` | Analytics endpoint | `https://analytics.example.com` |
| `VITE_ANALYTICS_WEBSITE_ID` | Analytics website ID | `site-123` |

### Agent Configuration

**Environment Variables:**

| Variable | Description | Example |
|----------|-------------|---------|
| `AGENT_NAME` | Agent name | `production-java-01` |
| `AGENT_TYPE` | Agent type (java/linux/python/custom) | `java` |
| `SERVER_URL` | Main service URL | `https://monitor.example.com` |
| `API_KEY` | Agent API key | `agent-key-123` |
| `HEARTBEAT_INTERVAL` | Heartbeat interval (ms) | `60000` |
| `COLLECTION_INTERVAL` | Collection interval (ms) | `60000` |
| `JAVA_PID` | Java process ID (for java type) | `1234` |
| `JMAP_PATH` | Path to jmap binary | `/usr/bin/jmap` |
| `JSTAT_PATH` | Path to jstat binary | `/usr/bin/jstat` |

### Database Configuration

**MySQL Connection Pool:**

```javascript
// server/_core/env.ts
export const DB_POOL_CONFIG = {
  min: 2,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};
```

**Adjust pool size based on:**
- Number of concurrent users
- Number of agents submitting stats
- Report generation frequency

---

## Deployment

### Production Deployment Checklist

**Before deploying:**

- [ ] Database backups configured
- [ ] SSL/TLS certificates obtained
- [ ] Environment variables set securely
- [ ] Database migrations tested
- [ ] Agent API keys generated
- [ ] Firewall rules configured
- [ ] Health checks configured
- [ ] Monitoring and alerting set up

### Kubernetes Deployment

**Example Helm values:**

```yaml
# values.yaml
replicaCount: 3

image:
  repository: universal-stat-collector
  tag: "1.0.0"
  pullPolicy: IfNotPresent

service:
  type: LoadBalancer
  port: 3000
  targetPort: 3000

ingress:
  enabled: true
  className: "nginx"
  hosts:
    - host: "monitor.example.com"
      paths:
        - path: /
          pathType: Prefix

resources:
  requests:
    memory: "512Mi"
    cpu: "250m"
  limits:
    memory: "1Gi"
    cpu: "500m"

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
  targetCPUUtilizationPercentage: 80
```

### SSL/TLS Configuration

**Using Let's Encrypt with Nginx:**

```nginx
server {
    listen 443 ssl http2;
    server_name monitor.example.com;

    ssl_certificate /etc/letsencrypt/live/monitor.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/monitor.example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Troubleshooting

### Common Issues

**Issue: Database connection failed**

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution:**
1. Verify MySQL is running: `systemctl status mysql`
2. Check connection string in `.env`
3. Verify credentials: `mysql -u user -p -h localhost`
4. Check firewall rules: `sudo ufw allow 3306`

**Issue: Agent cannot connect to main service**

```
Error: ECONNREFUSED - Connection refused
```

**Solution:**
1. Verify main service is running: `curl http://localhost:3000/health`
2. Check firewall rules on main service
3. Verify agent API key is correct
4. Check network connectivity: `ping monitor.example.com`

**Issue: High memory usage**

**Solution:**
1. Check database connection pool size
2. Implement data retention policy
3. Archive old stats to S3
4. Increase available memory

**Issue: Slow stat collection**

**Solution:**
1. Increase collection timeout
2. Reduce collection frequency
3. Optimize database indexes
4. Check agent CPU/memory usage

### Monitoring and Logging

**View logs:**

```bash
# Docker
docker-compose logs -f app

# Systemd
journalctl -u stat-collector-agent -f

# File-based
tail -f /var/log/stat-collector/app.log
```

**Health checks:**

```bash
# Main service
curl http://localhost:3000/health

# Agent
curl http://localhost:9090/health
```

**Database health:**

```bash
mysql -u stat_user -p stat_collector -e "SELECT COUNT(*) FROM stats;"
```

---

## Next Steps

1. **Access Web UI:** Navigate to `http://localhost:3000`
2. **Create first project:** Use Web UI to create a monitoring project
3. **Register agents:** Register agents for your monitored systems
4. **Configure stat collection:** Set up stat types and collection intervals
5. **Create dashboards:** Build custom dashboards for visualization
6. **Set up reports:** Configure report templates and schedules

---

## Support and Documentation

For additional help:
- Check project documentation: `/docs`
- Review API documentation: `API_DOCUMENTATION.md`
- Check database schema: `DATABASE_SCHEMA.md`
- Review tech stack: `TECH_STACK.md`

---

**Document End**
