import { Document } from "../entities/Document";

export interface DocumentRepository {
  /**
   * Retrieves a document by its ID
   */
  getById(id: string): Promise<Document>;

  /**
   * Saves a document state (for compatibility or fast-read caching, if not purely event-sourced)
   */
  save(document: Document): Promise<void>;
}
