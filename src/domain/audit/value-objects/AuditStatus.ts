export type AuditStatus = "Planned" | "Active" | "InReview" | "Closed";

export function isValidAuditStatus(status: string): status is AuditStatus {
  return ["Planned", "Active", "InReview", "Closed"].includes(status);
}
