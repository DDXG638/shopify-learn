import { NextResponse } from "next/server";
import { clearAuthToken } from "@/lib/auth";

export async function POST() {
  await clearAuthToken();
  return NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"));
}
