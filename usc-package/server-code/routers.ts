import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  getProjectsByUserId,
  getProjectById,
  getUserProjectRole,
  createProject,
  getAgentsByProjectId,
  getAgentById,
  createAgent,
  getStatTypesByProjectId,
  getStatTypesByAgentId,
  getReportsByProjectId,
  getDashboardsByProjectId,
  createDashboard,
  getAddonsByProjectId,
  logAuditEvent,
  insertStats,
  getStatsByAgentAndType,
  getUserById,
  getAgentByApiKey,
  updateAgentStatus,
} from "./db";
import { nanoid } from "nanoid";

// Helper to verify project access
async function verifyProjectAccess(projectId: number, userId: number, minRole?: 'viewer' | 'editor' | 'admin') {
  const role = await getUserProjectRole(projectId, userId);
  if (!role) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You do not have access to this project',
    });
  }

  if (minRole) {
    const roleHierarchy = { viewer: 0, editor: 1, admin: 2 };
    if (roleHierarchy[role] < roleHierarchy[minRole]) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: `This action requires ${minRole} role`,
      });
    }
  }

  return role;
}

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ========================================================================
  // Projects Router
  // ========================================================================
  projects: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getProjectsByUserId(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createProject({
          name: input.name,
          description: input.description,
          ownerId: ctx.user.id,
        });

        // Log audit event
        await logAuditEvent({
          userId: ctx.user.id,
          action: 'project_created',
          resourceType: 'project',
          details: { name: input.name },
        });

        return { success: true };
      }),

    getById: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);
        return getProjectById(input.projectId);
      }),

    update: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'admin');

        // TODO: Implement update logic
        await logAuditEvent({
          projectId: input.projectId,
          userId: ctx.user.id,
          action: 'project_updated',
          resourceType: 'project',
          resourceId: input.projectId,
        });

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'admin');

        // TODO: Implement delete logic
        await logAuditEvent({
          projectId: input.projectId,
          userId: ctx.user.id,
          action: 'project_deleted',
          resourceType: 'project',
          resourceId: input.projectId,
        });

        return { success: true };
      }),
  }),

  // ========================================================================
  // Agents Router
  // ========================================================================
  agents: router({
    list: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);
        return getAgentsByProjectId(input.projectId);
      }),

    create: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().min(1).max(255),
        type: z.enum(['java', 'linux', 'python', 'custom']),
        hostname: z.string().optional(),
        ipAddress: z.string().optional(),
        port: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'editor');

        const apiKey = `agent-${nanoid(32)}`;
        await createAgent({
          projectId: input.projectId,
          name: input.name,
          type: input.type,
          hostname: input.hostname,
          ipAddress: input.ipAddress,
          port: input.port,
          apiKey,
          status: 'offline',
        });

        await logAuditEvent({
          projectId: input.projectId,
          userId: ctx.user.id,
          action: 'agent_created',
          resourceType: 'agent',
          details: { name: input.name, type: input.type },
        });

        return { success: true, apiKey };
      }),

    getById: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Agent not found' });
        }
        await verifyProjectAccess(agent.projectId, ctx.user.id);
        return agent;
      }),

    collect: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        statTypes: z.array(z.string()),
      }))
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Agent not found' });
        }
        await verifyProjectAccess(agent.projectId, ctx.user.id);

        // TODO: Implement actual stat collection via agent communication
        return {
          collectionId: nanoid(),
          status: 'pending',
          message: 'Stat collection request sent to agent',
        };
      }),
  }),

  // ========================================================================
  // Stats Router
  // ========================================================================
  stats: router({
    getHistory: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        agentId: z.number().optional(),
        statTypeId: z.number().optional(),
        startTime: z.number(),
        endTime: z.number(),
        limit: z.number().optional().default(1000),
      }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);

        if (!input.agentId || !input.statTypeId) {
          return [];
        }

        return getStatsByAgentAndType(
          input.agentId,
          input.statTypeId,
          input.startTime,
          input.endTime,
          input.limit
        );
      }),

    submit: publicProcedure
      .input(z.object({
        apiKey: z.string(),
        agentId: z.number(),
        timestamp: z.number(),
        stats: z.array(z.object({
          statTypeId: z.number(),
          value: z.number().optional(),
          stringValue: z.string().optional(),
          jsonValue: z.any().optional(),
          metadata: z.any().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        // Verify agent API key
        const agent = await getAgentByApiKey(input.apiKey);
        if (!agent || agent.id !== input.agentId) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid agent credentials',
          });
        }

        // Update agent status
        await updateAgentStatus(agent.id, 'online', new Date());

        // Insert stats
        const statsToInsert = input.stats.map(stat => ({
          projectId: agent.projectId,
          agentId: agent.id,
          statTypeId: stat.statTypeId,
          value: stat.value ? String(stat.value) : null,
          stringValue: stat.stringValue ?? null,
          jsonValue: stat.jsonValue ?? null,
          timestamp: input.timestamp,
          metadata: stat.metadata ?? null,
        }));


        await insertStats(statsToInsert);

        return { success: true, recordsStored: statsToInsert.length };
      }),
  }),

  // ========================================================================
  // Reports Router
  // ========================================================================
  reports: router({
    list: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);
        return getReportsByProjectId(input.projectId);
      }),

    generate: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().min(1).max(255),
        templateId: z.number().optional(),
        format: z.enum(['pdf', 'csv', 'json', 'html']).optional().default('pdf'),
        parameters: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'editor');

        // TODO: Implement report generation logic
        return {
          reportId: 1,
          status: 'pending',
          message: 'Report generation started',
        };
      }),
  }),

  // ========================================================================
  // Dashboards Router
  // ========================================================================
  dashboards: router({
    list: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);
        return getDashboardsByProjectId(input.projectId);
      }),

    create: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        layout: z.any(),
      }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'editor');

        await createDashboard({
          projectId: input.projectId,
          name: input.name,
          description: input.description,
          layout: input.layout,
          createdBy: ctx.user.id,
        });

        await logAuditEvent({
          projectId: input.projectId,
          userId: ctx.user.id,
          action: 'dashboard_created',
          resourceType: 'dashboard',
          details: { name: input.name },
        });

        return { success: true };
      }),
  }),

  // ========================================================================
  // Addons Router
  // ========================================================================
  addons: router({
    list: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id);
        return getAddonsByProjectId(input.projectId);
      }),

    install: protectedProcedure
      .input(z.object({
        projectId: z.number(),
        addonName: z.string(),
        version: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await verifyProjectAccess(input.projectId, ctx.user.id, 'admin');

        // TODO: Implement addon installation logic
        await logAuditEvent({
          projectId: input.projectId,
          userId: ctx.user.id,
          action: 'addon_installed',
          resourceType: 'addon',
          details: { name: input.addonName, version: input.version },
        });

        return { success: true, message: 'Addon installation started' };
      }),
  }),
});

export type AppRouter = typeof appRouter;
