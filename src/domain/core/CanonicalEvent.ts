export interface CanonicalEvent<T = any> {
    eventId: string;
    type: string; // The type of event e.g. "DocumentDrafted", "AuditPlanned"
    aggregate_id: string; // ID of the aggregate
    aggregateType: string; // e.g. "Document", "Audit"
    timestamp: number;
    actorId: string;
    organizationId: string;
    source: string;
    payload: T;
}
