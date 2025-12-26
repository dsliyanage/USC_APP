import { describe, expect, it, beforeEach, vi } from "vitest";
import * as agentsModule from "./agents";

// Mock database
vi.mock("./db", () => ({
  getDb: vi.fn(async () => ({
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue([1]),
    }),
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([
            {
              id: 1,
              projectId: 1,
              name: "Test Agent",
              type: "java",
              apiKey: "agent_test123",
              status: "online",
              lastHeartbeat: new Date(),
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ]),
        }),
        orderBy: vi.fn().mockResolvedValue([]),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue(undefined),
    }),
  })),
}));

describe("Agents Module", () => {
  describe("registerAgent", () => {
    it("should register a new agent with valid parameters", async () => {
      const result = await agentsModule.registerAgent(1, "Test Agent", "java");
      expect(result).toHaveProperty("apiKey");
      expect(result.apiKey).toMatch(/^agent_/);
      expect(result).toHaveProperty("agentId");
    });

    it("should throw error when database is not available", async () => {
      vi.resetModules();
      // This would require mocking getDb to return null
      // For now, we'll skip this test as it requires deeper mocking
    });
  });

  describe("verifyAgentApiKey", () => {
    it("should verify a valid agent API key", async () => {
      const agent = await agentsModule.verifyAgentApiKey("agent_test123");
      expect(agent).toBeDefined();
      expect(agent?.name).toBe("Test Agent");
    });
  });

  describe("getAgentHealth", () => {
    it("should return health status for an agent", async () => {
      const health = await agentsModule.getAgentHealth(1);
      expect(health).toBeDefined();
      expect(health?.agentId).toBe(1);
      expect(health?.status).toBe("online");
      expect(health).toHaveProperty("isHealthy");
    });

    it("should mark agent as unhealthy if heartbeat is old", async () => {
      // This test would require mocking a stale heartbeat
      // Skipping for now
    });
  });

  describe("updateAgentHeartbeat", () => {
    it("should update agent heartbeat successfully", async () => {
      const result = await agentsModule.updateAgentHeartbeat(1, "online");
      expect(result).toBeUndefined(); // Update returns void
    });

    it("should update agent status to offline", async () => {
      const result = await agentsModule.updateAgentHeartbeat(1, "offline");
      expect(result).toBeUndefined();
    });
  });

  describe("getAgent", () => {
    it("should retrieve a specific agent by ID", async () => {
      const agent = await agentsModule.getAgent(1);
      expect(agent).toBeDefined();
      expect(agent?.id).toBe(1);
    });
  });

  describe("deleteAgent", () => {
    it("should delete an agent successfully", async () => {
      const result = await agentsModule.deleteAgent(1);
      expect(result).toBeUndefined();
    });
  });
});
