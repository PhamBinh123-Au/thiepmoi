import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isAdminAuthenticated,
  isHttpsRequest,
  verifyAdminPasscode,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json(
    { authenticated },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { passcode?: unknown };
    const passcode =
      typeof body.passcode === "string" ? body.passcode.trim() : "";

    if (!passcode || !verifyAdminPasscode(passcode)) {
      return NextResponse.json(
        { error: "Mã PIN quản trị chưa chính xác." },
        { status: 401 }
      );
    }

    const { token } = createSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: isHttpsRequest(request),
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Yêu cầu đăng nhập không hợp lệ." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(request),
  });
  return response;
}
