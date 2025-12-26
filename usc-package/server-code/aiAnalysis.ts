import { invokeLLM } from "./_core/llm";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { stats, statTypes, agents } from "../drizzle/schema";

export interface DumpAnalysisResult {
  findings: string;
  recommendations: string;
  severity: "low" | "medium" | "high";
  metrics: {
    name: string;
    value: string;
    status: "normal" | "warning" | "critical";
  }[];
}

/**
 * Analyze a dump using AI
 */
export async function analyzeDumpWithAI(
  projectId: number,
  agentId: number,
  dumpData: Record<string, unknown>
): Promise<DumpAnalysisResult> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get agent info
  const agent = await db
    .select()
    .from(agents)
    .where(eq(agents.id, agentId))
    .limit(1);

  if (agent.length === 0) {
    throw new Error("Agent not found");
  }

  const agentInfo = agent[0];

  // Prepare dump summary for LLM
  const dumpSummary = JSON.stringify(dumpData, null, 2);

  // Call LLM for analysis
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an expert Java/system performance analyst. Analyze the provided dump data and provide:
1. Key findings about performance issues, memory leaks, or anomalies
2. Specific recommendations for improvement
3. Severity assessment (low, medium, high)

Format your response as JSON with fields: findings (string), recommendations (string), severity (string), metrics (array of {name, value, status})`,
      },
      {
        role: "user",
        content: `Analyze this dump from agent "${agentInfo.name}" (type: ${agentInfo.type}):\n\n${dumpSummary}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "dump_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            findings: {
              type: "string",
              description: "Key findings about the dump",
            },
            recommendations: {
              type: "string",
              description: "Recommendations for improvement",
            },
            severity: {
              type: "string",
              enum: ["low", "medium", "high"],
              description: "Severity level",
            },
            metrics: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  value: { type: "string" },
                  status: {
                    type: "string",
                    enum: ["normal", "warning", "critical"],
                  },
                },
                required: ["name", "value", "status"],
              },
            },
          },
          required: ["findings", "recommendations", "severity", "metrics"],
          additionalProperties: false,
        },
      },
    },
  });

  // Parse response
  const content = response.choices[0]?.message.content;
  if (!content || typeof content !== "string") {
    throw new Error("No response from LLM");
  }

  const analysisResult = JSON.parse(content) as DumpAnalysisResult;
  return analysisResult;
}

/**
 * Generate comparison analysis between two dumps
 */
export async function compareDumpsWithAI(
  dump1Data: Record<string, unknown>,
  dump2Data: Record<string, unknown>,
  dump1Name: string,
  dump2Name: string
): Promise<{
  changes: string;
  trends: string;
  recommendations: string;
}> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an expert performance analyst. Compare two dumps and identify:
1. Key changes between them
2. Performance trends
3. Recommendations based on the comparison

Format your response as JSON with fields: changes (string), trends (string), recommendations (string)`,
      },
      {
        role: "user",
        content: `Compare these two dumps:

Dump 1 (${dump1Name}):
${JSON.stringify(dump1Data, null, 2)}

Dump 2 (${dump2Name}):
${JSON.stringify(dump2Data, null, 2)}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "dump_comparison",
        strict: true,
        schema: {
          type: "object",
          properties: {
            changes: {
              type: "string",
              description: "Key changes between dumps",
            },
            trends: {
              type: "string",
              description: "Performance trends",
            },
            recommendations: {
              type: "string",
              description: "Recommendations",
            },
          },
          required: ["changes", "trends", "recommendations"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message.content;
  if (!content || typeof content !== "string") {
    throw new Error("No response from LLM");
  }

  return JSON.parse(content);
}

/**
 * Generate health report for an agent
 */
export async function generateAgentHealthReport(
  agentId: number,
  recentStats: Array<{ name: string; value: number; timestamp: number }>
): Promise<{
  summary: string;
  alerts: string[];
  recommendations: string[];
}> {
  const statsText = recentStats
    .map((s) => `${s.name}: ${s.value}`)
    .join("\n");

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are a system health analyst. Review the provided metrics and provide:
1. A brief health summary
2. Any alerts or issues detected
3. Recommendations for optimization

Format your response as JSON with fields: summary (string), alerts (array of strings), recommendations (array of strings)`,
      },
      {
        role: "user",
        content: `Analyze these agent metrics:\n\n${statsText}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "health_report",
        strict: true,
        schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            alerts: {
              type: "array",
              items: { type: "string" },
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["summary", "alerts", "recommendations"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message.content;
  if (!content || typeof content !== "string") {
    throw new Error("No response from LLM");
  }

  return JSON.parse(content);
}
