import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth";
import { getCustomer } from "@/lib/queries";

export async function GET() {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ customer: null });
  }

  const customer = await getCustomer(token);
  return NextResponse.json({ customer });
}
