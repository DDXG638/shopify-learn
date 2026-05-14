import { NextRequest, NextResponse } from "next/server";
import { customerCreate, customerAccessTokenCreate } from "@/lib/queries";
import { setAuthToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password, firstName, lastName } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "缺少 email 或 password" }, { status: 400 });
  }

  const createResult = await customerCreate({ email, password, firstName, lastName });

  if (createResult.customerUserErrors?.length) {
    return NextResponse.json(
      { error: createResult.customerUserErrors[0].message },
      { status: 400 }
    );
  }

  // 注册成功后自动登录
  const loginResult = await customerAccessTokenCreate(email, password);
  if (loginResult.customerAccessToken) {
    await setAuthToken(loginResult.customerAccessToken.accessToken);
  }

  return NextResponse.json({ success: true });
}
