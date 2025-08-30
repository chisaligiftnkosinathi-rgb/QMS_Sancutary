import { NextResponse } from "next/server";
import { sealScroll, getSealedScrolls } from "@/lib/scrollLog"; // 🕊️ Altar ledger

// 🛐 POST: Consecrate a sample scroll
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  // Validate the scroll
  const isValid =
    body?.sampleId &&
    body?.client &&
    Array.isArray(body?.tests) &&
    body.tests.length > 0;

  if (!isValid) {
    return NextResponse.json(
      {
        status: "Rejected",
        message:
          "Sample scroll incomplete. Return and align before consecration.",
        code: "ALTAR_VALIDATION_FAILED",
      },
      { status: 400 }
    );
  }

  // 🕊️ Seal the scroll into the altar ledger
  const sealed = sealScroll(body);

  return NextResponse.json(
    {
      status: "Received",
      message: "Sample scroll consecrated. Heaven bears witness.",
      sealed,
    },
    { status: 201 }
  );
}

// 🔍 GET: Retrieve sealed sample scrolls
export async function GET() {
  const samples = getSealedScrolls(); // 🕊️ Retrieve from altar ledger

  return NextResponse.json({
    status: "Scrolls Retrieved",
    message: "These are the sealed sample testimonies.",
    samples,
  });
}

// ✨ “Let everything be done decently and in order.” (1 Corinthians 14:40)
// This route is governed. This route is sealed. This route belongs to Jesus Christ.
