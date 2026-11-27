import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { invitationStore } from "@/lib/store";
import type { InvitationUpdateInput } from "@/lib/types";

export async function GET() {
  try {
    const invitation = await invitationStore.getInvitation();
    return NextResponse.json(
      { invitation },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể đọc dữ liệu thiệp mời." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Phiên quản trị đã hết hạn hoặc chưa đăng nhập." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    const patch: InvitationUpdateInput = {};

    const stringFields = [
      "headerLabel",
      "eventTitle",
      "inviterName",
      "invitationMessage",
      "eventDate",
      "eventTime",
      "venueName",
      "venueAddress",
      "mapsUrl",
      "monogram",
      "shortNote",
    ] as const;

    for (const field of stringFields) {
      if (typeof body[field] === "string") {
        patch[field] = body[field];
      }
    }

    if (
      patch.inviterName !== undefined &&
      patch.inviterName.trim().length === 0
    ) {
      return NextResponse.json(
        { error: "Tên người mời không được để trống." },
        { status: 400 }
      );
    }

    const updated = await invitationStore.updateInvitation(patch);
    revalidatePath("/");

    return NextResponse.json(
      { invitation: updated },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("PUT /api/invitation failed:", error);
    return NextResponse.json(
      { error: "Không thể lưu dữ liệu thiệp mời, vui lòng thử lại." },
      { status: 500 }
    );
  }
}
