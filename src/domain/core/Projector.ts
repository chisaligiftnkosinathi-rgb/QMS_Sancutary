/**
 * Projectors listen to Canonical Events appended to the EchoLedger
 * and mutate specialized Read Models or legacy systems (e.g. Firestore, SQL).
 */
export interface Projector {
  project(event: any, context?: any): Promise<void>;
}
