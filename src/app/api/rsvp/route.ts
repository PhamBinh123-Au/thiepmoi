import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { invitationStore } from "@/lib/store";
import type { RsvpChoice } from "@/lib/types";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập quản trị để xem danh sách hồi đáp." },
      { status: 401 }
    );
  }

  try {
    const rsvps = await invitationStore.listRsvps();
    const accepted = rsvps.filter((item) => item.choice === "Tôi đồng ý").length;
    const considering = rsvps.filter((item) => item.choice === "Suy nghĩ").length;

    return NextResponse.json(
      {
        rsvps,
        summary: {
          total: rsvps.length,
          accepted,
          considering,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể tải danh sách phản hồi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: {
    guestName?: unknown;
    choice?: unknown;
    note?: unknown;
  };
  try {
    body = (await request.json()) as {
      guestName?: unknown;
      choice?: unknown;
      note?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu hồi đáp không hợp lệ." },
      { status: 400 }
    );
  }

  if (body.choice !== "Tôi đồng ý" && body.choice !== "Suy nghĩ") {
    return NextResponse.json(
      { error: "Vui lòng chọn 'Tôi đồng ý' hoặc 'Suy nghĩ'." },
      { status: 400 }
    );
  }

  try {
    const choice: RsvpChoice = body.choice;
    const entry = await invitationStore.createRsvp({
      guestName: typeof body.guestName === "string" ? body.guestName : "",
      choice,
      note: typeof body.note === "string" ? body.note : "",
    });

    return NextResponse.json(
      { entry },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("POST /api/rsvp failed:", error);
    return NextResponse.json(
      { error: "Không thể ghi nhận hồi đáp, vui lòng thử lại." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập quản trị để xóa hồi đáp." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id") || "";

    if (!id) {
      const body = (await request.json().catch(() => null)) as {
        id?: unknown;
      } | null;
      if (body && typeof body.id === "string") {
        id = body.id;
      }
    }

    if (!id.trim()) {
      return NextResponse.json(
        { error: "Thiếu mã phản hồi cần xóa." },
        { status: 400 }
      );
    }

    const deleted = await invitationStore.deleteRsvp(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Không tìm thấy phản hồi này." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/rsvp failed:", error);
    return NextResponse.json(
      { error: "Không thể xóa phản hồi." },
      { status: 500 }
    );
  }
}
