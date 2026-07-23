import { CanonicalEvent } from "./AuditPlanned";
import { Observation } from "../value-objects/Observation";
import { Evidence } from "../value-objects/Evidence";
import { ClauseReference } from "../value-objects/ClauseReference";
import { FindingSeverity } from "../value-objects/FindingSeverity";

export interface FindingRecordedPayload {
  auditId: string;
  severity: FindingSeverity;
  description: string;
  observations: Observation[];
}

export type FindingRecordedEvent = CanonicalEvent<FindingRecordedPayload>;

export interface EvidenceAttachedPayload {
  findingId: string;
  evidence: Evidence;
}

export type EvidenceAttachedEvent = CanonicalEvent<EvidenceAttachedPayload>;

export interface ClauseReferencedPayload {
  findingId: string;
  clauseReference: ClauseReference;
}

export type ClauseReferencedEvent = CanonicalEvent<ClauseReferencedPayload>;

export interface FindingRequiresCAPAPayload {
  findingId: string;
  reason: string;
}

export type FindingRequiresCAPAEvent = CanonicalEvent<FindingRequiresCAPAPayload>;
