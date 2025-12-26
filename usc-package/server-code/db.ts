import { and, eq, inArray, isNull, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  projects,
  projectMembers,
  agents,
  statTypes,
  stats,
  reports,
  dashboards,
  addons,
  uploadedFiles,
  auditLogs,
  InsertProject,
  InsertAgent,
  InsertStat,
  InsertReport,
  InsertDashboard,
  InsertAuditLog,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// User Queries
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Project Queries
// ============================================================================

export async function createProject(data: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(projects).values(data);
  return result;
}

export async function getProjectsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get projects owned by user or where user is a member
  const ownedProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, userId));

  const memberProjects = await db
    .select({ project: projects })
    .from(projectMembers)
    .innerJoin(projects, eq(projectMembers.projectId, projects.id))
    .where(eq(projectMembers.userId, userId));

  const allProjects = [
    ...ownedProjects,
    ...memberProjects.map(m => m.project),
  ];

  // Remove duplicates
  const uniqueProjects = Array.from(
    new Map(allProjects.map(p => [p.id, p])).values()
  );

  return uniqueProjects;
}

export async function getProjectById(projectId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserProjectRole(projectId: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const project = await getProjectById(projectId);
  if (project?.ownerId === userId) return 'admin';

  const result = await db
    .select()
    .from(projectMembers)
    .where(
      and(
        eq(projectMembers.projectId, projectId),
        eq(projectMembers.userId, userId)
      )
    )
    .limit(1);

  return result.length > 0 ? result[0].role : undefined;
}

// ============================================================================
// Agent Queries
// ============================================================================

export async function createAgent(data: InsertAgent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(agents).values(data);
  return result;
}

export async function getAgentsByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(agents)
    .where(eq(agents.projectId, projectId))
    .orderBy(desc(agents.createdAt));
}

export async function getAgentById(agentId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(agents)
    .where(eq(agents.id, agentId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAgentByApiKey(apiKey: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(agents)
    .where(eq(agents.apiKey, apiKey))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateAgentStatus(
  agentId: number,
  status: 'online' | 'offline' | 'error',
  lastHeartbeat?: Date
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status };
  if (lastHeartbeat) {
    updateData.lastHeartbeat = lastHeartbeat;
  }

  return db
    .update(agents)
    .set(updateData)
    .where(eq(agents.id, agentId));
}

// ============================================================================
// Stat Type Queries
// ============================================================================

export async function getStatTypesByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(statTypes)
    .where(eq(statTypes.projectId, projectId))
    .orderBy(asc(statTypes.name));
}

export async function getStatTypesByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(statTypes)
    .where(eq(statTypes.agentId, agentId))
    .orderBy(asc(statTypes.name));
}

// ============================================================================
// Stats Queries
// ============================================================================

export async function insertStats(statsData: InsertStat[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(stats).values(statsData);
}

export async function getStatsByAgentAndType(
  agentId: number,
  statTypeId: number,
  startTime: number,
  endTime: number,
  limit: number = 1000
) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(stats)
    .where(
      and(
        eq(stats.agentId, agentId),
        eq(stats.statTypeId, statTypeId)
      )
    )
    .orderBy(desc(stats.timestamp))
    .limit(limit);
}

// ============================================================================
// Report Queries
// ============================================================================

export async function createReport(data: InsertReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reports).values(data);
  return result;
}

export async function getReportsByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reports)
    .where(eq(reports.projectId, projectId))
    .orderBy(desc(reports.createdAt));
}

export async function getReportById(reportId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(reports)
    .where(eq(reports.id, reportId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Dashboard Queries
// ============================================================================

export async function createDashboard(data: InsertDashboard) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(dashboards).values(data);
}

export async function getDashboardsByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(dashboards)
    .where(eq(dashboards.projectId, projectId))
    .orderBy(desc(dashboards.createdAt));
}

export async function getDashboardById(dashboardId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(dashboards)
    .where(eq(dashboards.id, dashboardId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Addon Queries
// ============================================================================

export async function getAddonsByProjectId(projectId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(addons)
    .where(eq(addons.projectId, projectId))
    .orderBy(asc(addons.name));
}

// ============================================================================
// Audit Log Queries
// ============================================================================

export async function logAuditEvent(data: InsertAuditLog) {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(auditLogs).values(data);
  } catch (error) {
    console.error("[Database] Failed to log audit event:", error);
  }
}
