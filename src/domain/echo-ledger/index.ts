import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { Projector } from '../core/Projector';
import { FirestoreProjector } from '../../infrastructure/projectors/FirestoreProjector';

const firebaseConfig = typeof window !== 'undefined' && (window as any).__firebase_config 
  ? JSON.parse((window as any).__firebase_config) 
  : {};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const appId = typeof window !== 'undefined' && (window as any).__app_id ? (window as any).__app_id : 'default-qms-app-id';

class Ledger {
  private projectors: Projector[] = [];

  constructor() {
    // Register the default projectors
    this.registerProjector(new FirestoreProjector());
  }

  registerProjector(projector: Projector) {
    this.projectors.push(projector);
  }

  /**
   * Appends an event to the canonical event store and broadcasts it to all projectors.
   */
  async append(event: any, userId: string) {
    console.log(`[EchoLedger] Appending Event: ${event.type}`, event);

    // 1. Write the raw event to the canonical ledger collection (Event Store)
    const ledgerRef = collection(db, `/artifacts/${appId}/users/${userId}/echo_ledger`);
    await addDoc(ledgerRef, event);

    // 2. Broadcast to all registered projectors
    for (const projector of this.projectors) {
      await projector.project(event, { userId });
    }
  }
}

export const echoLedger = new Ledger();
