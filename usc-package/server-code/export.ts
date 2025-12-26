/**
 * Data export utilities for CSV and JSON formats
 */

export interface ExportOptions {
  format: "csv" | "json";
  includeHeaders?: boolean;
  dateFormat?: "iso" | "locale" | "timestamp";
}

export interface ExportData {
  dumps?: Array<Record<string, unknown>>;
  metrics?: Array<Record<string, unknown>>;
  alerts?: Array<Record<string, unknown>>;
  comparisons?: Array<Record<string, unknown>>;
}

/**
 * Export data to CSV format
 */
export function exportToCSV(
  data: Array<Record<string, unknown>>,
  filename: string,
  options?: Partial<ExportOptions>
): string {
  const opts = {
    includeHeaders: true,
    dateFormat: "iso" as const,
    ...options,
  };

  if (data.length === 0) {
    return "";
  }

  const headers = Object.keys(data[0]);
  const rows: string[] = [];

  // Add headers
  if (opts.includeHeaders) {
    rows.push(headers.map((h) => `"${h}"`).join(","));
  }

  // Add data rows
  for (const row of data) {
    const values = headers.map((header) => {
      const value = row[header];

      // Handle different data types
      if (value === null || value === undefined) {
        return '""';
      }

      if (value instanceof Date) {
        if (opts.dateFormat === "timestamp") {
          return value.getTime().toString();
        } else if (opts.dateFormat === "locale") {
          return `"${value.toLocaleString()}"`;
        } else {
          return `"${value.toISOString()}"`;
        }
      }

      if (typeof value === "string") {
        return `"${value.replace(/"/g, '""')}"`;
      }

      if (typeof value === "object") {
        return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      }

      return value.toString();
    });

    rows.push(values.join(","));
  }

  return rows.join("\n");
}

/**
 * Export data to JSON format
 */
export function exportToJSON(
  data: ExportData,
  filename: string,
  options?: Partial<ExportOptions>
): string {
  const opts = {
    dateFormat: "iso" as const,
    ...options,
  };

  // Convert dates based on format option
  const processValue = (value: unknown): unknown => {
    if (value instanceof Date) {
      if (opts.dateFormat === "timestamp") {
        return value.getTime();
      } else if (opts.dateFormat === "locale") {
        return value.toLocaleString();
      } else {
        return value.toISOString();
      }
    }

    if (typeof value === "object" && value !== null) {
      if (Array.isArray(value)) {
        return value.map(processValue);
      }

      const processed: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(value)) {
        processed[key] = processValue(val);
      }
      return processed;
    }

    return value;
  };

  const processedData = processValue(data) as ExportData;
  return JSON.stringify(processedData, null, 2);
}

/**
 * Generate CSV download content
 */
export function generateCSVDownload(
  data: Array<Record<string, unknown>>,
  filename: string
): { content: string; mimeType: string; filename: string } {
  const csv = exportToCSV(data, filename);
  return {
    content: csv,
    mimeType: "text/csv;charset=utf-8;",
    filename: `${filename}.csv`,
  };
}

/**
 * Generate JSON download content
 */
export function generateJSONDownload(
  data: ExportData,
  filename: string
): { content: string; mimeType: string; filename: string } {
  const json = exportToJSON(data, filename);
  return {
    content: json,
    mimeType: "application/json;charset=utf-8;",
    filename: `${filename}.json`,
  };
}

/**
 * Format dump data for export
 */
export function formatDumpForExport(dump: Record<string, unknown>) {
  return {
    dumpId: dump.id,
    dumpName: dump.name,
    dumpType: dump.dumpType,
    timestamp: dump.timestamp,
    agentId: dump.agentId,
    heapUsage: dump.heapUsage,
    heapMax: dump.heapMax,
    threadCount: dump.threadCount,
    gcCount: dump.gcCount,
    gcTime: dump.gcTime,
    fileSize: dump.fileSize,
    status: dump.status,
  };
}

/**
 * Format comparison data for export
 */
export function formatComparisonForExport(
  dump1: Record<string, unknown>,
  dump2: Record<string, unknown>,
  metrics: Array<Record<string, unknown>>
) {
  return {
    comparison: {
      dump1: {
        id: dump1.id,
        name: dump1.name,
        timestamp: dump1.timestamp,
      },
      dump2: {
        id: dump2.id,
        name: dump2.name,
        timestamp: dump2.timestamp,
      },
      comparisonTime: new Date(),
    },
    metrics: metrics.map((m) => ({
      metricName: m.name,
      dump1Value: m.dump1Value,
      dump2Value: m.dump2Value,
      change: m.change,
      changePercent: m.changePercent,
      trend: m.trend,
      status: m.status,
    })),
  };
}

/**
 * Format alert data for export
 */
export function formatAlertForExport(alert: Record<string, unknown>) {
  return {
    alertId: alert.id,
    projectId: alert.projectId,
    agentId: alert.agentId,
    metricName: alert.metricName,
    metricValue: alert.metricValue,
    severity: alert.severity,
    message: alert.message,
    acknowledged: alert.acknowledged,
    createdAt: alert.createdAt,
    acknowledgedAt: alert.acknowledgedAt,
  };
}

/**
 * Create download blob for browser
 */
export function createDownloadBlob(content: string, mimeType: string): Blob {
  return new Blob([content], { type: mimeType });
}

/**
 * Generate download URL
 */
export function generateDownloadUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

/**
 * Trigger file download in browser
 */
export function triggerDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
