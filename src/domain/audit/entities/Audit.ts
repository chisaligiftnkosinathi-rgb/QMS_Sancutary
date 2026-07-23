import { AuditStatus } from "../value-objects/AuditStatus";
import { AuditPlannedPayload } from "../events/AuditPlanned";

export interface PlanAuditInput {
  organizationId: string;
  scope: string;
  auditorId: string;
  scheduledDate: string;
}

export class Audit {
  public id: string;
  public organizationId: string;
  public status: AuditStatus;
  public scope: string;
  public auditorId: string;
  public scheduledDate: string;
  public actualDate?: string;
  public createdAt: number;

  private constructor(data: any) {
    this.id = data.id;
    this.organizationId = data.organizationId;
    this.status = data.status;
    this.scope = data.scope;
    this.auditorId = data.auditorId;
    this.scheduledDate = data.scheduledDate;
    this.actualDate = data.actualDate;
    this.createdAt = data.createdAt;
  }

  /**
   * Factory method to plan a new audit.
   */
  public static create(input: PlanAuditInput): Audit {
    if (!input.organizationId) throw new Error("Organization ID is required to plan an audit.");
    if (!input.scope) throw new Error("Audit scope is required.");
    if (!input.auditorId) throw new Error("Auditor ID is required.");
    if (!input.scheduledDate) throw new Error("Scheduled Date is required.");

    const year = new Date().getFullYear();
    const uniqueHash = Math.random().toString(36).substring(2, 6).toUpperCase();
    const auditId = `AUD-${year}-${uniqueHash}`;

    return new Audit({
      id: auditId,
      organizationId: input.organizationId,
      status: "Planned",
      scope: input.scope,
      auditorId: input.auditorId,
      scheduledDate: input.scheduledDate,
      createdAt: Date.now(),
    });
  }

  /**
   * Transition: Start an Audit
   */
  public start(actualDate: string): void {
    if (this.status !== "Planned") {
      throw new Error(`Cannot start audit. Current status is ${this.status}. Expected 'Planned'.`);
    }
    if (!actualDate) {
      throw new Error("Actual date is required to start an audit.");
    }
    
    this.status = "Active";
    this.actualDate = actualDate;
  }

  /**
   * Generates the payload for Canonical Events.
   */
  public toEventPayload(): any {
    return {
      organizationId: this.organizationId,
      scope: this.scope,
      auditorId: this.auditorId,
      scheduledDate: this.scheduledDate,
    };
  }
}
