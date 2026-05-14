import { NextRequest, NextResponse } from "next/server";
import { customerAccessTokenCreate } from "@/lib/queries";
import { setAuthToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "缺少 email 或 password" }, { status: 400 });
  }

  const result = await customerAccessTokenCreate(email, password);

  if (result.customerUserErrors?.length) {
    return NextResponse.json(
      { error: result.customerUserErrors[0].message },
      { status: 401 }
    );
  }

  if (!result.customerAccessToken) {
    return NextResponse.json({ error: "登录失败" }, { status: 401 });
  }

  await setAuthToken(result.customerAccessToken.accessToken);

  return NextResponse.json({
    success: true,
    expiresAt: result.customerAccessToken.expiresAt,
  });
}
