// 🕊️ QMS Sanctuary Document API Route
// Purpose: Backend gateway for creating, fetching, updating, and deleting documents

import { NextResponse } from "next/server";

// TEMP STORAGE (for local testing)
// When connecting Firebase, you’ll replace this with Firestore logic.
let documents: any[] = [];

/**
 * GET /api/documents
 * Fetch all documents
 */
export async function GET() {
  try {
    return NextResponse.json(documents);
  } catch (err: any) {
    console.error("🔥 GET /documents error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/documents
 * Create a new document
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newDoc = {
      id: Date.now().toString(),
      name: body.name,
      type: body.type,
      version: body.version || "1.0",
      status: body.status || "Active",
      lastUpdated: new Date().toISOString(),
      expiry: body.expiry || null,
    };

    documents.unshift(newDoc);
    return NextResponse.json(newDoc, { status: 201 });
  } catch (err: any) {
    console.error("🔥 POST /documents error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/documents/[id]
 * For now, handled in frontend mock mode
 */
