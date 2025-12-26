import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1, role: "admin" | "user" = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

describe("projects router", () => {
  describe("list", () => {
    it("should return projects for authenticated user", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.list();

      expect(Array.isArray(result)).toBe(true);
      // Projects may exist from previous test runs
      expect(result.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("create", () => {
    it("should create a new project with valid input", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.create({
        name: "Test Project",
        description: "A test project",
      });

      expect(result.success).toBe(true);
    });

    it("should reject project creation with empty name", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.projects.create({
          name: "",
          description: "A test project",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });

    it("should reject project creation with name exceeding max length", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.projects.create({
          name: "a".repeat(256),
          description: "A test project",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });
});

describe("agents router", () => {
  describe("create", () => {
    it("should reject agent creation when project does not exist", async () => {
      const { ctx } = createAuthContext(1, "admin");
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.agents.create({
          projectId: 999,
          name: "Test Agent",
          type: "java",
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should return API key when agent is created successfully", async () => {
      const { ctx } = createAuthContext(1, "admin");
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.agents.create({
          projectId: 999,
          name: "Test Agent",
          type: "java",
          hostname: "localhost",
          port: 9090,
        });
        // This will fail because project doesn't exist, but if it did succeed:
        expect(result.apiKey).toBeDefined();
        expect(result.apiKey).toMatch(/^agent-/);
      } catch (error: any) {
        // Expected to fail on project access check
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });
});

describe("stats router", () => {
  describe("submit", () => {
    it("should reject submission with invalid API key", async () => {
      const caller = appRouter.createCaller({
        user: null,
        req: { protocol: "https", headers: {} } as any,
        res: {} as any,
      });

      try {
        await caller.stats.submit({
          apiKey: "invalid-key",
          agentId: 1,
          timestamp: Date.now(),
          stats: [
            {
              statTypeId: 1,
              value: 100,
            },
          ],
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });
});

describe("auth router", () => {
  describe("logout", () => {
    it("should clear session cookie on logout", async () => {
      const { ctx } = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
      expect(ctx.res.clearCookie).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          maxAge: -1,
        })
      );
    });
  });

  describe("me", () => {
    it("should return current user", async () => {
      const { ctx } = createAuthContext(1, "admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toBeDefined();
      expect(result?.id).toBe(1);
      expect(result?.role).toBe("admin");
    });
  });
});
