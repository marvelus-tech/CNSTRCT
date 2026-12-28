import { scrubDatabaseError } from "../db/driver";

export type CronErrorCode = "database_quota_exceeded" | "database_unavailable" | "cron_failed";

export function isDatabaseQuotaError(error: unknown) {
  if (!(error instanceof Error)) return false;
  return error.name === "DatabaseError" && /HTTP status 402|exceeded the quota/i.test(error.message);
}

export function cronErrorCode(error: unknown): CronErrorCode {
  if (isDatabaseQuotaError(error)) return "database_quota_exceeded";
  if (error instanceof Error && (error.name === "DatabaseError" || error.name === "EphemeralDatabaseError")) {
    return "database_unavailable";
  }
  return "cron_failed";
}

export function logCronError(context: string, error: unknown) {
  console.error(`[cron] ${context}: ${scrubDatabaseError(error).message}`);
}
