import { Audit } from "../entities/Audit";

/**
 * Abstracts persistence for the Audit aggregate.
 * Ensures the application layer does not depend on Firestore, PostgreSQL, etc.
 */
export interface AuditRepository {
  /**
   * Retrieves an Audit aggregate by its canonical ID.
   */
  getById(auditId: string): Promise<Audit | null>;
  
  // Note: Aggregates are typically saved via the EchoLedger (Event Sourcing),
  // but if doing state-based persistence alongside events, we'd add save() here.
  // For AXIONYX, saving happens via EchoLedger emitting to Projectors,
  // so the Repository is primarily for READ (hydration).
}
