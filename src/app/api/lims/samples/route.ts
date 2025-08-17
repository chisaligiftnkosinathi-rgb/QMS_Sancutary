import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  // TODO: validate & store offline-first; sync when online
  return NextResponse.json({ ok: true, received: body }, { status: 201 });
}

export async function GET() {
  // TODO: return locally stored samples
  return NextResponse.json({ samples: [] });
}
