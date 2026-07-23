import { Command } from "../../core/Command";
import { DocumentType } from "../value-objects/DocumentType";

export interface DraftDocumentCommand extends Command {
  payload: {
    title: string;
    type: DocumentType;
    ownerId: string;
    contentUri: string;
  };
}

export interface SubmitDocumentCommand extends Command {
  payload: {
    documentId: string;
  };
}

export interface ApproveDocumentCommand extends Command {
  payload: {
    documentId: string;
  };
}

export interface PublishDocumentCommand extends Command {
  payload: {
    documentId: string;
    effectiveDate: string;
    reviewDate: string;
  };
}

export interface ArchiveDocumentCommand extends Command {
  payload: {
    documentId: string;
  };
}
