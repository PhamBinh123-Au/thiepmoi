"use client";

import { Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import { useState } from "react";

interface AdminLoginGateProps {
  onSuccess: () => void;
}

export function AdminLoginGate({ onSuccess }: AdminLoginGateProps) {
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });

      const data = (await response.json()) as {
        authenticated?: boolean;
        error?: string;
      };

      if (!response.ok || !data.authenticated) {
        setError(data.error || "Mã PIN quản trị chưa chính xác.");
        return;
      }

      onSuccess();
    } catch {
      setError("Không thể kết nối máy chủ, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#F6F2EA] px-4 py-12 text-[#252A1D]">
      <div className="w-full max-w-md rounded-xl border border-[#C9B282]/60 bg-[#FBF8F1] p-7 shadow-[0_20px_50px_-18px_rgba(37,42,29,0.2)] sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9B282]/70 bg-[#5E1B28] text-[#FBF8F1] shadow-sm">
            <Lock className="h-5 w-5" />
          </div>
          <p className="font-editorial mt-4 text-xs font-semibold uppercase tracking-[0.26em] text-[#5A6446]">
            Khu Vực Quản Trị
          </p>
          <h1 className="font-editorial mt-1.5 text-2xl font-semibold text-[#252A1D]">
            Đăng Nhập Quản Lý Thiệp Mời
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#5C5B52]">
            Nhập mã PIN quản trị (biến môi trường{" "}
            <code className="rounded bg-[#ECE5D6] px-1.5 py-0.5 text-[11px] text-[#3D462F]">
              ADMIN_PASSCODE
            </code>
            ) để chỉnh sửa nội dung thiệp và xem phản hồi từ khách mời.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode"
              className="mb-1.5 block text-xs font-medium text-[#3D462F]"
            >
              Mã PIN / Mật khẩu quản trị
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6446]" />
              <input
                id="admin-passcode"
                type={showPasscode ? "text" : "password"}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoComplete="current-password"
                placeholder="Nhập mã PIN..."
                className="w-full rounded-lg border border-[#C9B282]/70 bg-[#F6F2EA]/70 py-2.5 pl-10 pr-10 text-sm text-[#252A1D] placeholder:text-[#5C5B52]/55 focus:border-[#5E1B28] focus:bg-white focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? "Ẩn mã PIN" : "Hiện mã PIN"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#5C5B52] hover:text-[#252A1D]"
              >
                {showPasscode ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-[#5E1B28]/30 bg-[#5E1B28]/8 px-3.5 py-2 text-xs text-[#5E1B28]"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading || !passcode.trim()}
            className="w-full cursor-pointer rounded-lg bg-[#5E1B28] px-4 py-2.5 text-sm font-medium text-[#FBF8F1] shadow-sm transition-colors hover:bg-[#7A2435] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang xác thực..." : "Mở khóa trang quản trị"}
          </button>
        </form>
      </div>
    </div>
  );
}
