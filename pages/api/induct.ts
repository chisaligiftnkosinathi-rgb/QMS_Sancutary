// 🔗 Import declarations — each one a gate of alignment
import { NextApiRequest, NextApiResponse } from 'next';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  FieldValue,
} from 'firebase/firestore';

/**
 * 🕊️ Steward induction interface.
 * Names the scroll fields with reverence.
 */
interface StewardInduction {
  name: string;
  calling: string;
  testimony?: string;
  createdAt?: FieldValue; // 🔥 Timestamp sealed by heaven
}

/**
 * 🛐 API handler for steward inductions.
 * Receives scrolls, validates format, and archives them in Firestore.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // 🧱 Only allow POST requests
    if (req.method !== 'POST') {
      return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // 🛡️ Guard against empty body
    if (!req.body) {
      return res.status(400).json({ message: 'Request body is empty' });
    }

    let data: StewardInduction;
    try {
      data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    } catch {
      return res.status(400).json({ message: 'Invalid JSON in request body' });
    }

    // 🔥 Add timestamp for heavenly record
    data.createdAt = serverTimestamp();

    // 📜 Archive the scroll in Firestore
    const docRef = await addDoc(collection(db, 'stewardInductions'), data);

    return res.status(200).json({
      message: 'Scroll received and archived in God’s glory.',
      id: docRef.id,
    });
  } catch (error) {
    console.error('🔥 Induction Error:', error);
    return res.status(500).json({
      message: 'Holy work interrupted. Please try again.',
      error,
    });
  }
}
