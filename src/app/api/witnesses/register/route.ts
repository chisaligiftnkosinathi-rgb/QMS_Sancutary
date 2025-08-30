import { NextResponse } from "next/server";

type WitnessScroll = {
  name: string;
  role: "Sealer" | "Reviewer" | "Overseer";
  scrollRef: string;
};

const witnessLedger: WitnessScroll[] = [];

// 🛐 POST: Register a witness scroll
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  const isValid =
    body?.name &&
    ["Sealer", "Reviewer", "Overseer"].includes(body?.role) &&
    body?.scrollRef;

  if (!isValid) {
    return NextResponse.json(
      {
        status: "Rejected",
        message: "Witness scroll incomplete. Return and align before registry.",
        code: "WITNESS_VALIDATION_FAILED",
      },
      { status: 400 }
    );
  }

  const sealed: WitnessScroll = {
    name: body.name,
    role: body.role,
    scrollRef: body.scrollRef,
  };

  witnessLedger.push(sealed);

  return NextResponse.json(
    {
      status: "Registered",
      message: "Witness scroll sealed. Steward recorded before heaven.",
      sealed,
      loggedAt: new Date().toISOString(),
    },
    { status: 201 }
  );
}

// 🔍 GET: Retrieve all registered witnesses
export async function GET() {
  return NextResponse.json({
    status: "Witnesses Retrieved",
    message: "These are the stewards who bear testimony.",
    witnesses: witnessLedger,
  });
}

// ✨ “By the mouth of two or three witnesses every word shall be established.” (2 Corinthians 13:1)
// This gate is governed. This registry is sealed. This belongs to Jesus Christ.
