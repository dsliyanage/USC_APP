# Universal Stat Collector

A comprehensive enterprise-grade monitoring and statistics collection platform built with React, Express, tRPC, and Drizzle ORM. The system provides agent-server architecture for collecting, analyzing, and visualizing metrics from multiple sources.

## Features

### Core Capabilities

- **Agent-Server Architecture** - Distributed agents collect statistics from monitored systems
- **Multi-Project Management** - Organize monitoring by logical groupings
- **Role-Based Access Control** - Admin, Editor, and Viewer roles with project-level permissions
- **Real-Time Dashboards** - Interactive charts and visualizations with live updates
- **Report Generation** - Automated reports with AI-powered analysis
- **Addon System** - Extensible architecture for custom integrations
- **Manual File Upload** - Analyze statistics from servers without direct access
- **Audit Logging** - Complete action tracking for compliance

### Supported Agent Types

- **Java Applications** - JVM metrics (heap, GC, threads, classes)
- **Linux Servers** - System metrics (CPU, memory, disk, network)
- **Python Services** - Application metrics (requests, response time, errors)
- **Custom Scripts** - User-defined metric collection

### Report Templates

- Performance Report - Detailed performance analysis
- Health Check - System health overview
- Data Analysis - Statistical deep-dive
- Capacity Planning - Resource forecasting
- AI Insights - Anomaly detection and recommendations

---

## Tech Stack

### Frontend

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - Component library
- **Recharts** - Data visualization
- **tRPC** - Type-safe API client
- **Wouter** - Lightweight routing

### Backend

- **Express 4** - Web framework
- **tRPC 11** - RPC framework
- **Drizzle ORM** - Database abstraction
- **MySQL/TiDB** - Data persistence
- **Node.js** - Runtime

### Testing

- **Vitest** - Unit testing framework
- **TypeScript** - Type checking

### Deployment

- **Manus Platform** - Managed hosting with OAuth integration
- **S3 Storage** - File storage for reports and uploads
- **MySQL Database** - Persistent data storage

---

## Project Structure

```
universal-stat-collector/
├── client/                          # Frontend application
│   ├── src/
│   │   ├── pages/                  # Page components
│   │   │   ├── Home.tsx            # Landing page
│   │   │   ├── Dashboard.tsx       # Main dashboard
│   │   │   ├── Projects.tsx        # Project management
│   │   │   ├── Agents.tsx          # Agent management
│   │   │   ├── Reports.tsx         # Report generation
│   │   │   ├── DashboardsPage.tsx  # Custom dashboards
│   │   │   └── Administration.tsx  # Admin panel
│   │   ├── components/             # Reusable components
│   │   │   ├── DashboardLayout.tsx # Main layout
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── lib/
│   │   │   └── trpc.ts             # tRPC client
│   │   ├── App.tsx                 # Router setup
│   │   └── main.tsx                # Entry point
│   ├── public/                      # Static assets
│   └── index.html                   # HTML template
│
├── server/                          # Backend application
│   ├── routers.ts                  # tRPC procedures
│   ├── db.ts                       # Database queries
│   ├── storage.ts                  # S3 integration
│   ├── *.test.ts                   # Unit tests
│   └── _core/                      # Framework internals
│
├── drizzle/                         # Database schema
│   ├── schema.ts                   # Table definitions
│   └── migrations/                 # Schema migrations
│
├── shared/                          # Shared types and constants
│   └── const.ts                    # Constants
│
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Vite config
├── tailwind.config.ts               # Tailwind config
├── drizzle.config.ts                # Drizzle config
│
├── TECH_STACK.md                    # Technology decisions
├── PROJECT_PROPOSAL.md              # Project overview
├── DATABASE_SCHEMA.md               # Database design
├── API_DOCUMENTATION.md             # API reference
├── INSTALLATION_GUIDE.md            # Setup instructions
├── USER_GUIDE.md                    # User documentation
└── README.md                        # This file
```

---

## Getting Started

### Prerequisites

- Node.js 22.13.0+
- pnpm 10.15.1+
- MySQL 8.0+ or TiDB compatible database
- Manus account for OAuth integration

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/universal-stat-collector.git
   cd universal-stat-collector
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Initialize database**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Run tests**
   ```bash
   pnpm test
   ```

### Build for Production

```bash
pnpm build
pnpm start
```

---

## Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts with OAuth integration |
| `projects` | Monitoring projects |
| `projectMembers` | Project-level access control |
| `agents` | Stat collector agents |
| `statTypes` | Available stat types per project |
| `stats` | Time-series statistics data |
| `reports` | Generated reports |
| `reportTemplates` | Report template definitions |
| `dashboards` | Custom dashboard configurations |
| `addons` | Installed addon management |
| `uploadedFiles` | Manual stat file uploads |
| `auditLogs` | Comprehensive audit trail |

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for detailed schema information.

---

## API Documentation

### Authentication

All API calls use OAuth authentication via Manus. Session cookies are automatically managed.

### tRPC Procedures

#### Projects
- `projects.list()` - List user's projects
- `projects.create(input)` - Create new project
- `projects.update(id, input)` - Update project
- `projects.delete(id)` - Delete project

#### Agents
- `agents.list(projectId)` - List project agents
- `agents.create(input)` - Register new agent
- `agents.update(id, input)` - Update agent configuration
- `agents.delete(id)` - Remove agent

#### Statistics
- `stats.submit(input)` - Submit stats from agent
- `stats.get(input)` - Retrieve historical stats
- `stats.getTypes(projectId)` - List available stat types

#### Reports
- `reports.generate(input)` - Generate new report
- `reports.list(projectId)` - List project reports
- `reports.delete(id)` - Delete report

#### Dashboards
- `dashboards.list(projectId)` - List dashboards
- `dashboards.create(input)` - Create dashboard
- `dashboards.update(id, input)` - Update dashboard
- `dashboards.delete(id)` - Delete dashboard

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

---

## Testing

### Run Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run specific test file
pnpm test server/projects.test.ts
```

### Test Coverage

- **Unit Tests** - API routers and database queries
- **Integration Tests** - End-to-end workflows
- **Type Safety** - TypeScript compilation checks

Current test coverage includes:
- ✅ Projects router (4 tests)
- ✅ Agents router (2 tests)
- ✅ Stats router (1 test)
- ✅ Auth router (2 tests)
- ✅ Logout functionality (1 test)

---

## Development

### Code Style

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting

### Running Linter

```bash
pnpm format
```

### Type Checking

```bash
pnpm check
```

---

## Deployment

### Manus Platform

The application is optimized for deployment on Manus:

1. **Create checkpoint**
   ```bash
   # Checkpoint is created automatically after major changes
   ```

2. **Publish to Manus**
   - Click "Publish" button in Management UI
   - Select checkpoint version
   - Configure custom domain (optional)

3. **Environment Variables**
   - Automatically injected by Manus
   - No manual configuration needed

### External Hosting

For deployment to external platforms:

1. **Build application**
   ```bash
   pnpm build
   ```

2. **Set environment variables**
   - `DATABASE_URL` - MySQL connection string
   - `JWT_SECRET` - Session signing secret
   - `VITE_APP_ID` - OAuth app ID
   - `OAUTH_SERVER_URL` - OAuth provider URL

3. **Start server**
   ```bash
   pnpm start
   ```

---

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string | Yes |
| `JWT_SECRET` | Session cookie signing secret | Yes |
| `VITE_APP_ID` | OAuth application ID | Yes |
| `OAUTH_SERVER_URL` | OAuth provider base URL | Yes |
| `VITE_OAUTH_PORTAL_URL` | OAuth login portal URL | Yes |
| `OWNER_OPEN_ID` | Owner's OAuth ID | Yes |
| `OWNER_NAME` | Owner's display name | Yes |

### System Settings

Configure in Administration panel:
- Maximum agents per system
- Maximum projects allowed
- Data retention period (days)
- Backup frequency
- Alert settings

---

## Troubleshooting

### Common Issues

**Agent not connecting**
- Verify network connectivity
- Check API key configuration
- Ensure firewall allows agent port
- Review agent logs

**Missing statistics**
- Verify agent is online
- Check stat types are enabled
- Ensure sufficient system resources
- Review agent configuration

**Report generation fails**
- Verify project has data
- Check disk space availability
- Try different report template
- Review system logs

See [INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md) for detailed troubleshooting.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## Support

For support and questions:

1. Check [USER_GUIDE.md](./USER_GUIDE.md) for usage instructions
2. Review [INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md) for setup help
3. Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details
4. Contact system administrator

---

## Roadmap

### Phase 1 (Current)
- ✅ Core agent-server architecture
- ✅ Multi-project management
- ✅ Role-based access control
- ✅ Basic dashboards
- ✅ Report generation

### Phase 2 (Planned)
- [ ] Real-time WebSocket updates
- [ ] Advanced alerting system
- [ ] Custom metric definitions
- [ ] Data export to external systems
- [ ] Mobile app support

### Phase 3 (Future)
- [ ] Machine learning anomaly detection
- [ ] Predictive analytics
- [ ] Multi-tenant SaaS deployment
- [ ] Advanced RBAC with custom roles
- [ ] Kubernetes-native deployment

---

## Acknowledgments

- Built with React, Express, and Drizzle ORM
- UI components from shadcn/ui
- Hosted on Manus platform
- OAuth authentication via Manus

---

## Version

**Current Version:** 1.0.0  
**Last Updated:** December 2025

---

## Contact

For inquiries and feedback, please contact the development team through the Manus platform.
