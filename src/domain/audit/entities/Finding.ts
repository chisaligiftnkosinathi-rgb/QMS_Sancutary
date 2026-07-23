import { Evidence } from "../value-objects/Evidence";
import { ClauseReference } from "../value-objects/ClauseReference";
import { Observation } from "../value-objects/Observation";
import { FindingSeverity } from "../value-objects/FindingSeverity";

export interface CreateFindingInput {
  auditId: string;
  organizationId: string;
  severity: FindingSeverity;
  description: string;
  observations: Observation[];
  clauseReferences: ClauseReference[];
  evidence: Evidence[];
}

export class Finding {
  public id: string;
  public auditId: string;
  public organizationId: string;
  public severity: FindingSeverity;
  public description: string;
  public observations: Observation[];
  public clauseReferences: ClauseReference[];
  public evidence: Evidence[];
  public createdAt: number;

  private constructor(data: any) {
    this.id = data.id;
    this.auditId = data.auditId;
    this.organizationId = data.organizationId;
    this.severity = data.severity;
    this.description = data.description;
    this.observations = data.observations;
    this.clauseReferences = data.clauseReferences;
    this.evidence = data.evidence;
    this.createdAt = data.createdAt;
  }

  /**
   * Factory method to record a new finding.
   */
  public static create(input: CreateFindingInput): Finding {
    if (!input.auditId) throw new Error("Audit ID is required to record a finding.");
    if (!input.severity) throw new Error("Severity is required for a finding.");
    if (!input.description) throw new Error("Description is required for a finding.");
    if (!input.observations || input.observations.length === 0) {
      throw new Error("At least one observation must be provided to justify a finding.");
    }

    const uniqueHash = Math.random().toString(36).substring(2, 8).toUpperCase();
    const findingId = `FND-${uniqueHash}`;

    return new Finding({
      id: findingId,
      auditId: input.auditId,
      organizationId: input.organizationId,
      severity: input.severity,
      description: input.description,
      observations: input.observations,
      clauseReferences: input.clauseReferences || [],
      evidence: input.evidence || [],
      createdAt: Date.now(),
    });
  }

  // Domain behavior could be added here, e.g., escalating severity, adding more evidence later.
}
