import { FindingRepository } from '../../domain/audit/repositories/FindingRepository';
import { Finding } from '../../domain/audit/entities/Finding';

export class FirestoreFindingRepository implements FindingRepository {
  async getById(findingId: string): Promise<Finding | null> {
    console.log(`[FirestoreFindingRepository] Mock loading Finding aggregate: ${findingId}`);
    return null;
  }

  async getByAuditId(auditId: string): Promise<Finding[]> {
    console.log(`[FirestoreFindingRepository] Mock loading Findings for Audit: ${auditId}`);
    return [];
  }
}
