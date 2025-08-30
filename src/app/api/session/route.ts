import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { JWT_NAME } from "@/lib/auth";

export async function GET() {
  // Spirit-led: await the cookies store if it's a promise
  const cookieStore = await cookies(); 
  const token = cookieStore.get(JWT_NAME)?.value;
  const user = token ? verifyToken(token) : null;

  return NextResponse.json({ user });
}
