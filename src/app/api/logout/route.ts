import { NextResponse } from "next/server";
import { auth } from "@/lib/firebase";

export async function POST() {
  try {
    // Sign out the user from Firebase
    await auth.signOut();

    // Respond with success
    return NextResponse.json({ message: "You have departed the Sanctuary" });
  } catch (error) {
    console.error("Error logging out:", error);
    return NextResponse.json({ message: "Error while leaving the Sanctuary" }, { status: 500 });
  }
}
