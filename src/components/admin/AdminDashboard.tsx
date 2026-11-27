"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Hourglass,
  Link2,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { WaxSealSvg } from "@/components/invitation/VintageArtwork";
import { formatTimestampVi } from "@/lib/date-format";
import type { InvitationData, RsvpChoice, RsvpEntry } from "@/lib/types";
import { useIsMounted } from "@/lib/use-is-mounted";
import { AdminLoginGate } from "./AdminLoginGate";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialInvitation: InvitationData | null;
  initialRsvps: RsvpEntry[];
  initialStoragePersistent?: boolean;
}

type FilterMode = "all" | RsvpChoice;

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function AdminDashboard({
  initialAuthenticated,
  initialInvitation,
  initialRsvps,
  initialStoragePersistent = true,
}: AdminDashboardProps) {
  const isMounted = useIsMounted();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [formState, setFormState] = useState<InvitationData>(
    initialInvitation ?? {
      headerLabel: "TRÂN TRỌNG KÍNH MỜI",
      eventTitle: "",
      inviterName: "",
      invitationMessage: "",
      eventDate: "2026-12-20",
      eventTime: "18:30",
      venueName: "",
      venueAddress: "",
      mapsUrl: "",
      monogram: "Q&N",
      shortNote: "",
      updatedAt: "",
    }
  );
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(initialRsvps);

  // Invitation editor status
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Personalized guest link generator
  const [guestLinkInput, setGuestLinkInput] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // RSVP table state
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshingRsvps, setRefreshingRsvps] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setRefreshingRsvps(true);
    try {
      const [invRes, rsvpRes] = await Promise.all([
        fetch("/api/invitation", { cache: "no-store" }),
        fetch("/api/rsvp", { cache: "no-store" }),
      ]);

      if (rsvpRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (invRes.ok) {
        const invJson = (await invRes.json()) as {
          invitation?: InvitationData;
        };
        if (invJson.invitation) {
          setFormState(invJson.invitation);
        }
      }

      if (rsvpRes.ok) {
        const rsvpJson = (await rsvpRes.json()) as { rsvps?: RsvpEntry[] };
        if (rsvpJson.rsvps) {
          setRsvps(rsvpJson.rsvps);
        }
      }
    } finally {
      setRefreshingRsvps(false);
    }
  }, []);

  const handleLoginSuccess = async () => {
    setAuthenticated(true);
    await loadAdminData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setRsvps([]);
  };

  const handleFieldChange = (
    field: keyof Omit<InvitationData, "updatedAt">,
    value: string
  ) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (saveFeedback) setSaveFeedback(null);
  };

  const handleSaveInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setSaveFeedback(null);

    try {
      const response = await fetch("/api/invitation", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          headerLabel: formState.headerLabel,
          eventTitle: formState.eventTitle,
          inviterName: formState.inviterName,
          invitationMessage: formState.invitationMessage,
          eventDate: formState.eventDate,
          eventTime: formState.eventTime,
          venueName: formState.venueName,
          venueAddress: formState.venueAddress,
          mapsUrl: formState.mapsUrl,
          monogram: formState.monogram,
          shortNote: formState.shortNote,
        }),
      });

      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }

      const data = (await response.json()) as {
        invitation?: InvitationData;
        error?: string;
      };

      if (!response.ok || !data.invitation) {
        throw new Error(data.error || "Không thể lưu thay đổi.");
      }

      setFormState(data.invitation);
      setSaveFeedback({
        type: "success",
        text: "Đã lưu thay đổi! Trang thiệp công khai (/) đã được cập nhật.",
      });
    } catch (err) {
      setSaveFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Không thể lưu thay đổi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const generatedRelativeLink = useMemo(() => {
    const clean = guestLinkInput.trim();
    if (!clean) return "/";
    return `/?guest=${encodeURIComponent(clean)}`;
  }, [guestLinkInput]);

  const handleCopyGuestLink = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${generatedRelativeLink}`
        : generatedRelativeLink;
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDeleteRsvp = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      const response = await fetch(
        `/api/rsvp?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (response.ok) {
        setRsvps((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    const accepted = rsvps.filter((item) => item.choice === "Tôi đồng ý").length;
    const considering = rsvps.filter((item) => item.choice === "Suy nghĩ").length;
    return {
      total: rsvps.length,
      accepted,
      considering,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return rsvps.filter((entry) => {
      const matchesChoice =
        filterMode === "all" || entry.choice === filterMode;
      const matchesKeyword =
        !keyword ||
        entry.guestName.toLowerCase().includes(keyword) ||
        entry.note.toLowerCase().includes(keyword);
      return matchesChoice && matchesKeyword;
    });
  }, [rsvps, filterMode, searchTerm]);

  const handleExportCsv = () => {
    const headers = ["Tên khách", "Lựa chọn", "Lời nhắn", "Thời gian gửi"];
    const rows = filteredRsvps.map((item) => [
      escapeCsvCell(item.guestName),
      escapeCsvCell(item.choice),
      escapeCsvCell(item.note || ""),
      escapeCsvCell(formatTimestampVi(item.createdAt)),
    ]);

    // UTF-8 BOM ensures Vietnamese characters display properly in Excel
    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\r\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `danh-sach-rsvp-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (!isMounted) {
    return null;
  }

  if (!authenticated) {
    return <AdminLoginGate onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#F6F2EA] text-[#252A1D]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#C9B282]/45 bg-[#FBF8F1]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <p className="font-editorial text-[11px] font-semibold uppercase tracking-[0.25em] text-[#5A6446]">
              Bảng Điều Khiển Riêng
            </p>
            <h1 className="font-editorial text-xl font-semibold text-[#252A1D] sm:text-2xl">
              Quản Trị Thiệp Mời &amp; Phản Hồi
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3D462F]/30 bg-white px-3.5 py-2 text-xs font-medium text-[#3D462F] transition-colors hover:border-[#5E1B28]/50 hover:text-[#5E1B28]"
            >
              <span>Mở xem thiệp thực tế (/)</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C9B282]/70 bg-[#F6F2EA] px-3 py-2 text-xs font-medium text-[#5C5B52] transition-colors hover:border-[#5E1B28]/40 hover:text-[#5E1B28]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {!initialStoragePersistent ? (
        <div className="mx-auto mt-5 max-w-6xl px-4 sm:px-6">
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-[#5E1B28]/35 bg-[#5E1B28]/8 px-4 py-3 text-xs text-[#5E1B28]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="leading-relaxed">
              <strong>Lưu ý khi chạy trên Vercel:</strong> Hiện chưa gắn cơ sở
              dữ liệu đám mây nên phản hồi RSVP đang lưu tạm trên{" "}
              <code className="font-mono">/tmp</code> và có thể bị xóa hoặc
              không đồng bộ giữa các phiên serverless. Hãy vào{" "}
              <strong>Vercel Dashboard → Storage → Upstash Redis</strong> (miễn
              phí), kết nối vào dự án (biến{" "}
              <code className="font-mono">UPSTASH_REDIS_REST_URL</code> &amp;{" "}
              <code className="font-mono">UPSTASH_REDIS_REST_TOKEN</code> hoặc{" "}
              <code className="font-mono">KV_REST_API_*</code>) rồi{" "}
              <strong>Redeploy</strong> để lưu vĩnh viễn.
            </p>
          </div>
        </div>
      ) : null}

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 py-7 sm:px-6 lg:grid-cols-12">
        {/* SECTION 1: Invitation Editor + Guest Link Generator */}
        <section className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleSaveInvitation}
            className="rounded-xl border border-[#C9B282]/55 bg-[#FBF8F1] p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#C9B282]/35 pb-3.5">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#252A1D]">
                  1. Điều Chỉnh Thông Tin Thiệp
                </h2>
                <p className="text-xs text-[#5C5B52]">
                  Cập nhật trực tiếp nội dung hiển thị trên trang công khai.
                </p>
              </div>
              {formState.updatedAt ? (
                <span className="hidden text-[11px] text-[#5C5B52] sm:inline">
                  Cập nhật: {formatTimestampVi(formState.updatedAt)}
                </span>
              ) : null}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="inviterName"
                  className="mb-1 block text-xs font-medium text-[#3D462F]"
                >
                  Tên người mời *
                </label>
                <input
                  id="inviterName"
                  type="text"
                  required
                  maxLength={120}
                  value={formState.inviterName}
                  onChange={(e) =>
                    handleFieldChange("inviterName", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="eventDate"
                    className="mb-1 block text-xs font-medium text-[#3D462F]"
                  >
                    Ngày tổ chức *
                  </label>
                  <input
                    id="eventDate"
                    type="date"
                    required
                    value={formState.eventDate}
                    onChange={(e) =>
                      handleFieldChange("eventDate", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eventTime"
                    className="mb-1 block text-xs font-medium text-[#3D462F]"
                  >
                    Giờ tổ chức *
                  </label>
                  <input
                    id="eventTime"
                    type="time"
                    required
                    value={formState.eventTime}
                    onChange={(e) =>
                      handleFieldChange("eventTime", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="venueName"
                  className="mb-1 block text-xs font-medium text-[#3D462F]"
                >
                  Tên địa điểm *
                </label>
                <input
                  id="venueName"
                  type="text"
                  required
                  maxLength={160}
                  value={formState.venueName}
                  onChange={(e) =>
                    handleFieldChange("venueName", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="venueAddress"
                  className="mb-1 block text-xs font-medium text-[#3D462F]"
                >
                  Địa chỉ chi tiết *
                </label>
                <input
                  id="venueAddress"
                  type="text"
                  required
                  maxLength={300}
                  value={formState.venueAddress}
                  onChange={(e) =>
                    handleFieldChange("venueAddress", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="mapsUrl"
                  className="mb-1 block text-xs font-medium text-[#3D462F]"
                >
                  Đường dẫn Google Maps
                </label>
                <input
                  id="mapsUrl"
                  type="url"
                  maxLength={500}
                  placeholder="https://maps.google.com/..."
                  value={formState.mapsUrl}
                  onChange={(e) => handleFieldChange("mapsUrl", e.target.value)}
                  className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] placeholder:text-[#5C5B52]/50 focus:border-[#5E1B28] focus:outline-none"
                />
              </div>

              <div className="border-t border-[#C9B282]/35 pt-3">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5A6446]">
                  Thông tin bổ sung
                </p>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="headerLabel"
                        className="mb-1 block text-xs font-medium text-[#3D462F]"
                      >
                        Dòng tiêu đề lời mời
                      </label>
                      <input
                        id="headerLabel"
                        type="text"
                        maxLength={80}
                        value={formState.headerLabel}
                        onChange={(e) =>
                          handleFieldChange("headerLabel", e.target.value)
                        }
                        className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="monogram"
                        className="mb-1 block text-xs font-medium text-[#3D462F]"
                      >
                        Chữ lồng dấu sáp
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="monogram"
                          type="text"
                          maxLength={5}
                          value={formState.monogram}
                          onChange={(e) =>
                            handleFieldChange("monogram", e.target.value)
                          }
                          className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-2.5 py-2 text-center text-sm font-semibold uppercase text-[#5E1B28] focus:border-[#5E1B28] focus:outline-none"
                        />
                        <div className="shrink-0" title="Xem trước con dấu sáp">
                          <WaxSealSvg
                            monogram={formState.monogram}
                            size="sm"
                            className="h-9 w-9"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="eventTitle"
                      className="mb-1 block text-xs font-medium text-[#3D462F]"
                    >
                      Tên sự kiện / Tiêu đề thiệp
                    </label>
                    <input
                      id="eventTitle"
                      type="text"
                      maxLength={140}
                      value={formState.eventTitle}
                      onChange={(e) =>
                        handleFieldChange("eventTitle", e.target.value)
                      }
                      className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="invitationMessage"
                      className="mb-1 block text-xs font-medium text-[#3D462F]"
                    >
                      Lời ngỏ trang trọng
                    </label>
                    <textarea
                      id="invitationMessage"
                      rows={3}
                      maxLength={500}
                      value={formState.invitationMessage}
                      onChange={(e) =>
                        handleFieldChange("invitationMessage", e.target.value)
                      }
                      className="w-full resize-y rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="shortNote"
                      className="mb-1 block text-xs font-medium text-[#3D462F]"
                    >
                      Ghi chú ngắn (Dress code / Giờ đón khách)
                    </label>
                    <input
                      id="shortNote"
                      type="text"
                      maxLength={240}
                      value={formState.shortNote}
                      onChange={(e) =>
                        handleFieldChange("shortNote", e.target.value)
                      }
                      className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {saveFeedback ? (
              <div
                role="status"
                className={`mt-4 rounded-lg border px-3.5 py-2.5 text-xs ${
                  saveFeedback.type === "success"
                    ? "border-[#5A6446]/40 bg-[#5A6446]/10 text-[#3D462F]"
                    : "border-[#5E1B28]/35 bg-[#5E1B28]/10 text-[#5E1B28]"
                }`}
              >
                {saveFeedback.text}
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5E1B28] px-4 py-2.5 text-sm font-medium text-[#FBF8F1] shadow-xs transition-colors hover:bg-[#7A2435] disabled:cursor-wait disabled:opacity-70"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? "Đang lưu..." : "Lưu thay đổi"}</span>
              </button>
            </div>
          </form>

          {/* Personalized Guest Link Generator */}
          <div className="rounded-xl border border-[#C9B282]/55 bg-[#FBF8F1] p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#5E1B28]" />
              <h3 className="font-editorial text-base font-semibold text-[#252A1D]">
                Tạo Link Mời Nhanh Theo Tên Khách
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#5C5B52]">
              Nhập tên khách mời để tạo đường dẫn cá nhân hóa hiển thị lời chào{" "}
              <em>“Kính gửi: [Tên Khách]”</em> và tự điền sẵn ô RSVP.
            </p>

            <div className="mt-3.5 space-y-2.5">
              <input
                type="text"
                value={guestLinkInput}
                onChange={(e) => setGuestLinkInput(e.target.value)}
                placeholder="Ví dụ: Anh Minh & Chị Hà"
                className="w-full rounded-lg border border-[#C9B282]/70 bg-white px-3 py-2 text-sm text-[#252A1D] focus:border-[#5E1B28] focus:outline-none"
              />

              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg border border-[#C9B282]/45 bg-[#F6F2EA] px-3 py-2 text-xs text-[#3D462F]">
                  {generatedRelativeLink}
                </code>
                <button
                  type="button"
                  onClick={handleCopyGuestLink}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3D462F]/30 bg-white px-3 py-2 text-xs font-medium text-[#3D462F] transition-colors hover:border-[#5E1B28] hover:text-[#5E1B28]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#5A6446]" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <a
                  href={generatedRelativeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Mở thử link khách mời"
                  className="inline-flex items-center justify-center rounded-lg border border-[#C9B282]/60 bg-[#F6F2EA] p-2 text-[#5E1B28] transition-colors hover:bg-[#EFE8DA]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: RSVP Statistics & Results Table */}
        <section className="space-y-5 lg:col-span-7">
          {/* Overview Stat Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="rounded-xl border border-[#C9B282]/55 bg-[#FBF8F1] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5C5B52]">
                  Tổng số phản hồi
                </span>
                <Users className="h-4 w-4 text-[#5A6446]" />
              </div>
              <p className="font-ui mt-2 text-3xl font-semibold tabular-nums text-[#252A1D]">
                {stats.total}
              </p>
            </div>

            <div className="rounded-xl border border-[#5E1B28]/25 bg-[#FBF8F1] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5E1B28]">
                  Tôi đồng ý
                </span>
                <Heart className="h-4 w-4 text-[#5E1B28]" />
              </div>
              <p className="font-ui mt-2 text-3xl font-semibold tabular-nums text-[#5E1B28]">
                {stats.accepted}
              </p>
            </div>

            <div className="rounded-xl border border-[#C9B282]/70 bg-[#FBF8F1] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#3D462F]">
                  Suy nghĩ
                </span>
                <Hourglass className="h-4 w-4 text-[#8A9475]" />
              </div>
              <p className="font-ui mt-2 text-3xl font-semibold tabular-nums text-[#3D462F]">
                {stats.considering}
              </p>
            </div>
          </div>

          {/* Results Table Panel */}
          <div className="rounded-xl border border-[#C9B282]/55 bg-[#FBF8F1] p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9B282]/35 pb-4">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#252A1D]">
                  2. Kết Quả Lựa Chọn Từ Khách Mời
                </h2>
                <p className="text-xs text-[#5C5B52]">
                  Theo dõi hồi đáp thời gian thực từ thiệp mời công khai.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadAdminData}
                  disabled={refreshingRsvps}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C9B282]/70 bg-white px-3 py-1.5 text-xs font-medium text-[#3D462F] transition-colors hover:border-[#5E1B28]/45 hover:text-[#5E1B28] disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      refreshingRsvps ? "animate-spin" : ""
                    }`}
                  />
                  <span>Làm mới</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredRsvps.length === 0}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3D462F]/30 bg-[#3D462F] px-3 py-1.5 text-xs font-medium text-[#FBF8F1] transition-colors hover:bg-[#4B563A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Xuất CSV</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-lg border border-[#C9B282]/55 bg-[#F6F2EA] p-1">
                {(
                  [
                    { key: "all", label: `Tất cả (${stats.total})` },
                    {
                      key: "Tôi đồng ý",
                      label: `Tôi đồng ý (${stats.accepted})`,
                    },
                    {
                      key: "Suy nghĩ",
                      label: `Suy nghĩ (${stats.considering})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterMode(tab.key)}
                    className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      filterMode === tab.key
                        ? "bg-[#5E1B28] text-[#FBF8F1] shadow-xs"
                        : "text-[#5C5B52] hover:text-[#252A1D]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5B52]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm tên khách hoặc lời nhắn..."
                  className="w-full rounded-lg border border-[#C9B282]/60 bg-white py-1.5 pl-8 pr-3 text-xs text-[#252A1D] placeholder:text-[#5C5B52]/60 focus:border-[#5E1B28] focus:outline-none"
                />
              </div>
            </div>

            {/* Table / Empty state */}
            {filteredRsvps.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-[#C9B282]/70 bg-[#F6F2EA]/60 px-4 py-10 text-center">
                <p className="text-sm font-medium text-[#3D462F]">
                  {rsvps.length === 0
                    ? "Chưa có phản hồi nào từ khách mời."
                    : "Không có phản hồi nào khớp bộ lọc hiện tại."}
                </p>
                <p className="mt-1 text-xs text-[#5C5B52]">
                  Khi khách mở thiệp tại (/) và chọn “Tôi đồng ý” hoặc “Suy
                  nghĩ”, kết quả sẽ hiện ngay tại đây.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="mt-4 hidden overflow-x-auto sm:block">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#C9B282]/45 text-[11px] uppercase tracking-wider text-[#5C5B52]">
                        <th className="py-2.5 pr-3 font-semibold">Tên khách</th>
                        <th className="px-3 py-2.5 font-semibold">Lựa chọn</th>
                        <th className="px-3 py-2.5 font-semibold">Lời nhắn</th>
                        <th className="px-3 py-2.5 font-semibold">
                          Thời gian gửi
                        </th>
                        <th className="py-2.5 pl-3 text-right font-semibold">
                          Xóa
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C9B282]/25">
                      {filteredRsvps.map((entry) => (
                        <tr
                          key={entry.id}
                          className="transition-colors hover:bg-[#F6F2EA]/55"
                        >
                          <td className="py-3 pr-3 font-medium text-[#252A1D]">
                            {entry.guestName}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {entry.choice === "Tôi đồng ý" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#5E1B28] px-2.5 py-0.5 text-[11px] font-medium text-[#FBF8F1]">
                                Tôi đồng ý
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#C9B282] bg-[#F6F2EA] px-2.5 py-0.5 text-[11px] font-medium text-[#3D462F]">
                                Suy nghĩ
                              </span>
                            )}
                          </td>
                          <td className="max-w-xs px-3 py-3 text-[#5C5B52]">
                            {entry.note ? (
                              <span className="line-clamp-2">{entry.note}</span>
                            ) : (
                              <span className="text-[#5C5B52]/45">—</span>
                            )}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap text-[#5C5B52]">
                            {formatTimestampVi(entry.createdAt)}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              disabled={deletingId === entry.id}
                              onClick={() => handleDeleteRsvp(entry.id)}
                              title="Xóa phản hồi này"
                              className="inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-[#5C5B52] transition-colors hover:bg-[#5E1B28]/10 hover:text-[#5E1B28] disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="mt-4 space-y-3 sm:hidden">
                  {filteredRsvps.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-[#C9B282]/45 bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#252A1D]">
                            {entry.guestName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#5C5B52]">
                            {formatTimestampVi(entry.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {entry.choice === "Tôi đồng ý" ? (
                            <span className="rounded-full bg-[#5E1B28] px-2.5 py-0.5 text-[11px] font-medium text-[#FBF8F1]">
                              Tôi đồng ý
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#C9B282] bg-[#F6F2EA] px-2.5 py-0.5 text-[11px] font-medium text-[#3D462F]">
                              Suy nghĩ
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={deletingId === entry.id}
                            onClick={() => handleDeleteRsvp(entry.id)}
                            aria-label="Xóa phản hồi"
                            className="cursor-pointer rounded-md p-1 text-[#5C5B52] hover:text-[#5E1B28]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      {entry.note ? (
                        <p className="mt-2 rounded bg-[#F6F2EA]/70 px-2.5 py-1.5 text-xs italic text-[#3D462F]">
                          “{entry.note}”
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
