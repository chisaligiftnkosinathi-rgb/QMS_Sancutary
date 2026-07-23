import { CanonicalEvent } from "./AuditPlanned";

export interface AuditStartedPayload {
  actualDate: string;
}

export type AuditStartedEvent = CanonicalEvent<AuditStartedPayload>;
