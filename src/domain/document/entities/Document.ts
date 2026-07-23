import { DocumentType } from "../value-objects/DocumentType";
import { DocumentStatus } from "../value-objects/DocumentStatus";

export interface DraftDocumentInput {
  organizationId: string;
  title: string;
  type: DocumentType;
  ownerId: string;
  contentUri: string;
}

export class Document {
  public id: string;
  public docCode: string;
  public organizationId: string;
  public title: string;
  public type: DocumentType;
  public version: string;
  public status: DocumentStatus;
  public ownerId: string;
  public contentUri: string;
  public effectiveDate?: string;
  public reviewDate?: string;
  public supersedesId?: string;
  public createdAt: number;

  private constructor(data: any) {
    this.id = data.id;
    this.docCode = data.docCode;
    this.organizationId = data.organizationId;
    this.title = data.title;
    this.type = data.type;
    this.version = data.version;
    this.status = data.status;
    this.ownerId = data.ownerId;
    this.contentUri = data.contentUri;
    this.effectiveDate = data.effectiveDate;
    this.reviewDate = data.reviewDate;
    this.supersedesId = data.supersedesId;
    this.createdAt = data.createdAt;
  }

  /**
   * Factory method: Draft a new document
   */
  public static draft(input: DraftDocumentInput): Document {
    if (!input.organizationId) throw new Error("Organization ID is required.");
    if (!input.title || input.title.trim() === "") throw new Error("Document title is required.");
    if (!input.type) throw new Error("Document type is required.");
    if (!input.ownerId) throw new Error("Document owner is required.");
    if (!input.contentUri) throw new Error("Document content URI is required.");

    const uniqueHash = Math.random().toString(36).substring(2, 6).toUpperCase();
    const id = `doc_${Date.now()}_${uniqueHash}`;
    const docCode = `NEW-DOC-${Math.floor(Math.random() * 999)}`; // Would typically come from a sequence generator

    return new Document({
      id,
      docCode,
      organizationId: input.organizationId,
      title: input.title,
      type: input.type,
      version: "0.1", // Initial draft version
      status: "Draft",
      ownerId: input.ownerId,
      contentUri: input.contentUri,
      createdAt: Date.now(),
    });
  }

  /**
   * Transition: Submit for Approval
   */
  public submit(): void {
    if (this.status !== "Draft") {
      throw new Error(`Cannot submit document. Current status is ${this.status}. Expected 'Draft'.`);
    }
    this.status = "Pending Approval";
  }

  /**
   * Transition: Approve Document
   */
  public approve(): void {
    if (this.status !== "Pending Approval") {
      throw new Error(`Cannot approve document. Current status is ${this.status}. Expected 'Pending Approval'.`);
    }
    this.status = "Approved";
  }

  /**
   * Transition: Publish Document
   */
  public publish(effectiveDate: string, reviewDate: string): void {
    if (this.status !== "Approved") {
      throw new Error(`Cannot publish document. Current status is ${this.status}. Expected 'Approved'.`);
    }
    if (!effectiveDate || !reviewDate) {
      throw new Error("Effective Date and Review Date are required for publishing.");
    }
    this.status = "Published";
    this.version = "1.0"; // Or increment based on superseding logic
    this.effectiveDate = effectiveDate;
    this.reviewDate = reviewDate;
  }

  /**
   * Transition: Archive Document
   */
  public archive(): void {
    if (this.status === "Archived") {
      throw new Error("Document is already archived.");
    }
    this.status = "Archived";
  }

  /**
   * Reconstitute from persistence
   */
  public static reconstitute(data: any): Document {
    return new Document(data);
  }
}
