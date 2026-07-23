import { DocumentRepository } from "../../domain/document/repositories/DocumentRepository";
import { Document } from "../../domain/document/entities/Document";

/**
 * Temporary mock implementation mapping to our Firestore legacy model.
 */
export class FirestoreDocumentRepository implements DocumentRepository {
  private documents: Map<string, Document> = new Map();

  async getById(id: string): Promise<Document> {
    const doc = this.documents.get(id);
    if (!doc) {
      // Return a mock document if it doesn't exist in our memory map
      // This is purely for demonstrating the engine without a real DB hookup yet.
      const mockDoc = Document.draft({
        organizationId: "org_703",
        title: "Mock Title",
        type: "Procedure/SOP",
        ownerId: "mock_user",
        contentUri: "local:mock",
      });
      (mockDoc as any).id = id;
      return mockDoc;
    }
    return doc;
  }

  async save(document: Document): Promise<void> {
    this.documents.set(document.id, document);
    console.log(`[FirestoreDocumentRepository] Document ${document.id} saved in state: ${document.status}`);
  }
}

// Singleton for demonstration
export const firestoreDocumentRepo = new FirestoreDocumentRepository();
