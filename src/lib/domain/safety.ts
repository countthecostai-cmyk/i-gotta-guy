/** Shared between the report form (client) and the safety actions (server). */
export const REPORT_REASONS = ["harassment", "inappropriate", "unsafe", "scam", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  harassment: "Harassment or threats",
  inappropriate: "Offensive or inappropriate messages",
  unsafe: "Unsafe behavior",
  scam: "Scam or asking to pay outside the app",
  other: "Something else",
};
