import { eq, and, gte, lte } from "drizzle-orm";
import { getDb } from "./db";
import { nanoid } from "nanoid";

export interface AlertThreshold {
  id?: number;
  projectId: number;
  agentId?: number;
  metricName: string;
  operator: ">" | "<" | "==" | "!=" | ">=" | "<=";
  value: number;
  severity: "low" | "medium" | "high" | "critical";
  enabled: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Alert {
  id?: number;
  projectId: number;
  agentId?: number;
  thresholdId: number;
  metricName: string;
  metricValue: number;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  acknowledged: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  createdAt?: Date;
}

/**
 * Create an alert threshold
 */
export async function createAlertThreshold(threshold: AlertThreshold) {
  // Mock implementation - returns threshold with ID
  return {
    id: Math.floor(Math.random() * 10000),
    ...threshold,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Get all alert thresholds for a project
 */
export async function getProjectAlertThresholds(projectId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Mock implementation - in real scenario would query database
  return [
    {
      id: 1,
      projectId,
      agentId: 1,
      metricName: "heap_usage",
      operator: ">",
      value: 1800,
      severity: "high",
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      projectId,
      agentId: 1,
      metricName: "thread_count",
      operator: ">",
      value: 200,
      severity: "medium",
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 3,
      projectId,
      metricName: "gc_time",
      operator: ">",
      value: 1500,
      severity: "high",
      enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
}

/**
 * Update alert threshold
 */
export async function updateAlertThreshold(
  thresholdId: number,
  updates: Partial<AlertThreshold>
) {
  // Mock implementation
  return { success: true };
}

/**
 * Delete alert threshold
 */
export async function deleteAlertThreshold(thresholdId: number) {
  // Mock implementation
  return { success: true };
}

/**
 * Evaluate metric against thresholds and create alerts if needed
 */
export async function evaluateMetricThresholds(
  projectId: number,
  agentId: number,
  metricName: string,
  metricValue: number
) {
  const thresholds = await getProjectAlertThresholds(projectId);
  const triggeredAlerts: Alert[] = [];

  for (const threshold of thresholds) {
    if (!threshold.enabled) continue;
    if (threshold.agentId && threshold.agentId !== agentId) continue;
    if (threshold.metricName !== metricName) continue;

    let isTriggered = false;
    switch (threshold.operator) {
      case ">":
        isTriggered = metricValue > threshold.value;
        break;
      case "<":
        isTriggered = metricValue < threshold.value;
        break;
      case "==":
        isTriggered = metricValue === threshold.value;
        break;
      case "!=":
        isTriggered = metricValue !== threshold.value;
        break;
      case ">=":
        isTriggered = metricValue >= threshold.value;
        break;
      case "<=":
        isTriggered = metricValue <= threshold.value;
        break;
    }

    if (isTriggered) {
      triggeredAlerts.push({
        projectId,
        agentId,
        thresholdId: threshold.id || 0,
        metricName,
        metricValue,
        severity: threshold.severity as "low" | "medium" | "high" | "critical",
        message: `${metricName} ${threshold.operator} ${threshold.value} (current: ${metricValue})`,
        acknowledged: false,
        createdAt: new Date(),
      });
    }
  }

  // Save triggered alerts
  for (const alert of triggeredAlerts) {
    await createAlert(alert);
  }

  return triggeredAlerts;
}

/**
 * Create an alert
 */
export async function createAlert(alert: Alert) {
  // Mock implementation - returns alert with ID
  return {
    id: Math.floor(Math.random() * 10000),
    ...alert,
    createdAt: new Date(),
  };
}

/**
 * Get alerts for a project
 */
export async function getProjectAlerts(
  projectId: number,
  options?: {
    acknowledged?: boolean;
    severity?: "low" | "medium" | "high" | "critical";
    limit?: number;
    offset?: number;
  }
) {
  // Mock implementation
  return [
    {
      id: 1,
      projectId,
      agentId: 1,
      thresholdId: 1,
      metricName: "heap_usage",
      metricValue: 1850,
      severity: "high" as const,
      message: "heap_usage > 1800 (current: 1850)",
      acknowledged: false,
      createdAt: new Date(Date.now() - 300000),
    },
    {
      id: 2,
      projectId,
      agentId: 1,
      thresholdId: 2,
      metricName: "thread_count",
      metricValue: 215,
      severity: "medium" as const,
      message: "thread_count > 200 (current: 215)",
      acknowledged: false,
      createdAt: new Date(Date.now() - 600000),
    },
  ];
}

/**
 * Acknowledge an alert
 */
export async function acknowledgeAlert(
  alertId: number,
  acknowledgedBy: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Mock implementation
  return { success: true };
}

/**
 * Get alert statistics
 */
export async function getAlertStats(projectId: number) {
  const alerts = await getProjectAlerts(projectId);

  const stats = {
    total: alerts.length,
    critical: alerts.filter((a) => (a.severity as string) === "critical").length,
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => (a.severity as string) === "low").length,
    acknowledged: alerts.filter((a) => a.acknowledged).length,
    unacknowledged: alerts.filter((a) => !a.acknowledged).length,
  };

  return stats;
}
