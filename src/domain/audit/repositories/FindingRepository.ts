import { Finding } from "../entities/Finding";

export interface FindingRepository {
  getById(findingId: string): Promise<Finding | null>;
  getByAuditId(auditId: string): Promise<Finding[]>;
}
