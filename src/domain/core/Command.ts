/**
 * Represents an intent to perform an action within the domain.
 * Contains standard provenance metadata required by the AXIONYX Execution Model.
 */
export interface Command<TPayload> {
  actorId: string;
  organizationId: string;
  timestamp: number;
  source: 'web' | 'mobile' | 'api' | 'ai';
  idempotencyKey?: string;
  correlationId?: string;
  payload: TPayload;
}
