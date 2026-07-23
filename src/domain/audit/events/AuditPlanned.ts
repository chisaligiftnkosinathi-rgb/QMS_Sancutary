// src/domain/audit/events/AuditPlanned.ts

export interface AuditPlannedPayload {
  organizationId: string;
  scope: string;
  auditorId: string;
  scheduledDate: string;
}

export interface CanonicalEvent<T> {
  event_id: string;
  organization_id: string;
  aggregate_id: string;
  correlation_id: string;
  causation_id: string;
  actor_id: string;
  occurred_at: string;
  type: string;
  payload: T;
}

export type AuditPlannedEvent = CanonicalEvent<AuditPlannedPayload>;
