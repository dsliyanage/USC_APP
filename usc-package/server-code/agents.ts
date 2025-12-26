import { eq, and, gte, lte } from "drizzle-orm";
import { getDb } from "./db";
import { agents, stats, statTypes } from "../drizzle/schema";
import { nanoid } from "nanoid";

/**
 * Register a new agent
 */
export async function registerAgent(projectId: number, agentName: string, agentType: "java" | "linux" | "python" | "custom") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const apiKey = `agent_${nanoid(32)}`;
  const now = new Date();
  
  const result = await db.insert(agents).values({
    projectId,
    name: agentName,
    type: agentType,
    apiKey,
    status: "offline",
    lastHeartbeat: now,
    createdAt: now,
    updatedAt: now,
  });

  return { apiKey, agentId: result[0] };
}

/**
 * Verify agent API key and get agent info
 */
export async function verifyAgentApiKey(apiKey: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const agent = await db
    .select()
    .from(agents)
    .where(eq(agents.apiKey, apiKey))
    .limit(1);

  return agent.length > 0 ? agent[0] : null;
}

/**
 * Update agent heartbeat and status
 */
export async function updateAgentHeartbeat(agentId: number, status: "online" | "offline" = "online") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(agents)
    .set({
      status,
      lastHeartbeat: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(agents.id, agentId));
}

/**
 * Submit stats from an agent
 */
export async function submitAgentStats(
  agentId: number,
  projectId: number,
  statTypeId: number,
  value: number | string,
  metadata?: Record<string, unknown>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verify agent belongs to project
  const agent = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, agentId), eq(agents.projectId, projectId)))
    .limit(1);

  if (agent.length === 0) {
    throw new Error("Agent not found or does not belong to project");
  }

  // Insert stat
  await db.insert(stats).values({
    projectId,
    agentId,
    statTypeId,
    value: typeof value === "string" ? value : value.toString(),
    metadata: metadata ? JSON.stringify(metadata) : null,
    timestamp: Math.floor(Date.now()),
  });

  // Update agent heartbeat
  await updateAgentHeartbeat(agentId, "online");
}

/**
 * Get agent stats for a time range
 */
export async function getAgentStats(
  agentId: number,
  statTypeId: number,
  startTime: Date,
  endTime: Date
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const results = await db
    .select()
    .from(stats)
    .where(
      and(
        eq(stats.agentId, agentId),
        eq(stats.statTypeId, statTypeId),
        gte(stats.timestamp, Math.floor(startTime.getTime())),
        lte(stats.timestamp, Math.floor(endTime.getTime()))
      )
    )
    .orderBy(stats.timestamp);

  return results;
}

/**
 * Get all agents for a project
 */
export async function getProjectAgents(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(agents)
    .where(eq(agents.projectId, projectId))
    .orderBy(agents.name);
}

/**
 * Get agent details
 */
export async function getAgent(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(agents)
    .where(eq(agents.id, agentId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

/**
 * Delete agent
 */
export async function deleteAgent(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(agents).where(eq(agents.id, agentId));
}

/**
 * Get agent health status
 */
export async function getAgentHealth(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const agent = await getAgent(agentId);
  if (!agent) return null;

  const now = new Date();
  const lastHeartbeatTime = agent.lastHeartbeat ? new Date(agent.lastHeartbeat).getTime() : 0;
  const currentTime = now.getTime();
  const timeSinceHeartbeat = (currentTime - lastHeartbeatTime) / 1000; // in seconds

  return {
    agentId: agent.id,
    name: agent.name,
    status: agent.status,
    lastHeartbeat: agent.lastHeartbeat,
    timeSinceHeartbeat,
    isHealthy: timeSinceHeartbeat < 300, // Healthy if heartbeat within 5 minutes
  };
}
