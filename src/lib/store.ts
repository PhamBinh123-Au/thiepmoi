import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type {
  InvitationData,
  InvitationStoreAdapter,
  InvitationUpdateInput,
  RsvpChoice,
  RsvpCreateInput,
  RsvpEntry,
  StoreData,
} from "./types";

const PRIMARY_STORE_FILE = path.join(process.cwd(), "data", "store.json");
const FALLBACK_STORE_FILE = path.join(os.tmpdir(), "thiepmoi-store.json");
const INVITATION_REDIS_KEY = "thiepmoi:invitation";
const RSVPS_REDIS_KEY = "thiepmoi:rsvps";

export const DEFAULT_INVITATION: InvitationData = {
  headerLabel: "TRÂN TRỌNG KÍNH MỜI",
  eventTitle: "Dạ Tiệc Kỷ Niệm & Hội Ngộ Thân Mật",
  inviterName: "Minh Quân & Thảo Nguyên",
  invitationMessage:
    "Sự hiện diện của quý vị là niềm vinh hạnh lớn lao, góp phần làm nên buổi tối ấm áp, đong đầy kỷ niệm và tiếng cười bên những người thân thương.",
  eventDate: "2026-12-20",
  eventTime: "18:30",
  venueName: "Sảnh Vườn Thảo Điền — Villa Olive",
  venueAddress:
    "28 Đường Xuân Thủy, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=28+Xuan+Thuy+Thao+Dien+Ho+Chi+Minh",
  monogram: "Q&N",
  shortNote:
    "Đón khách từ 18:00 · Trang phục khuyến khích: Tông Kem, Be hoặc Xanh Olive",
  updatedAt: "2026-11-27T12:00:00.000Z",
};

function sanitizeString(value: unknown, maxLength: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLength);
}

export function sanitizeMapsUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

function normalizeMonogram(value: unknown, fallback: string): string {
  const cleaned = sanitizeString(value, 5, fallback).toUpperCase();
  return cleaned || fallback;
}

function normalizeInvitation(raw: Partial<InvitationData> | undefined): InvitationData {
  return {
    headerLabel:
      sanitizeString(raw?.headerLabel, 80, DEFAULT_INVITATION.headerLabel) ||
      DEFAULT_INVITATION.headerLabel,
    eventTitle:
      sanitizeString(raw?.eventTitle, 140, DEFAULT_INVITATION.eventTitle) ||
      DEFAULT_INVITATION.eventTitle,
    inviterName:
      sanitizeString(raw?.inviterName, 120, DEFAULT_INVITATION.inviterName) ||
      DEFAULT_INVITATION.inviterName,
    invitationMessage:
      sanitizeString(
        raw?.invitationMessage,
        500,
        DEFAULT_INVITATION.invitationMessage
      ) || DEFAULT_INVITATION.invitationMessage,
    eventDate:
      sanitizeString(raw?.eventDate, 20, DEFAULT_INVITATION.eventDate) ||
      DEFAULT_INVITATION.eventDate,
    eventTime:
      sanitizeString(raw?.eventTime, 20, DEFAULT_INVITATION.eventTime) ||
      DEFAULT_INVITATION.eventTime,
    venueName:
      sanitizeString(raw?.venueName, 160, DEFAULT_INVITATION.venueName) ||
      DEFAULT_INVITATION.venueName,
    venueAddress:
      sanitizeString(raw?.venueAddress, 300, DEFAULT_INVITATION.venueAddress) ||
      DEFAULT_INVITATION.venueAddress,
    mapsUrl:
      typeof raw?.mapsUrl === "string"
        ? sanitizeMapsUrl(raw.mapsUrl)
        : DEFAULT_INVITATION.mapsUrl,
    monogram: normalizeMonogram(raw?.monogram, DEFAULT_INVITATION.monogram),
    shortNote:
      typeof raw?.shortNote === "string"
        ? sanitizeString(raw.shortNote, 240, "")
        : DEFAULT_INVITATION.shortNote,
    updatedAt:
      typeof raw?.updatedAt === "string" && raw.updatedAt
        ? raw.updatedAt
        : DEFAULT_INVITATION.updatedAt,
  };
}

function isValidChoice(choice: unknown): choice is RsvpChoice {
  return choice === "Tôi đồng ý" || choice === "Suy nghĩ";
}

function normalizeRsvps(raw: unknown): RsvpEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: RsvpEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Partial<RsvpEntry>;
    if (!isValidChoice(record.choice)) continue;
    entries.push({
      id: sanitizeString(record.id, 64) || randomUUID(),
      guestName: sanitizeString(record.guestName, 100) || "Khách mời ẩn danh",
      choice: record.choice,
      note: sanitizeString(record.note, 400),
      createdAt:
        typeof record.createdAt === "string" && record.createdAt
          ? record.createdAt
          : new Date().toISOString(),
    });
  }
  return entries.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function buildRsvpEntry(input: RsvpCreateInput): RsvpEntry {
  if (!isValidChoice(input.choice)) {
    throw new Error("Lựa chọn hồi đáp không hợp lệ.");
  }
  return {
    id: randomUUID(),
    guestName: sanitizeString(input.guestName, 100) || "Khách mời ẩn danh",
    choice: input.choice,
    note: sanitizeString(input.note, 400),
    createdAt: new Date().toISOString(),
  };
}

async function readStoreFileIfExists(
  filePath: string
): Promise<StoreData | null> {
  try {
    const content = await readFile(filePath, "utf-8");
    const parsed = JSON.parse(content) as Partial<StoreData>;
    return {
      invitation: normalizeInvitation(parsed.invitation),
      rsvps: normalizeRsvps(parsed.rsvps),
    };
  } catch {
    return null;
  }
}

async function readBundledSeedStore(): Promise<StoreData> {
  const bundled = await readStoreFileIfExists(PRIMARY_STORE_FILE);
  if (bundled) {
    return bundled;
  }
  return {
    invitation: { ...DEFAULT_INVITATION },
    rsvps: [],
  };
}

function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NETLIFY
  );
}

function isReadOnlyFsError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

class JsonFileStoreAdapter implements InvitationStoreAdapter {
  private writeQueue: Promise<void> = Promise.resolve();
  private activeStoreFile = isServerlessRuntime()
    ? FALLBACK_STORE_FILE
    : PRIMARY_STORE_FILE;

  private async writeFileSafely(
    targetFile: string,
    data: StoreData
  ): Promise<void> {
    await mkdir(path.dirname(targetFile), { recursive: true });
    const payload = JSON.stringify(data, null, 2);
    const tmpFile = `${targetFile}.${process.pid}.${Date.now()}.${randomUUID()}.tmp`;
    await writeFile(tmpFile, payload, "utf-8");
    try {
      await rename(tmpFile, targetFile);
    } catch (error) {
      await unlink(tmpFile).catch(() => undefined);
      if (isReadOnlyFsError(error)) {
        throw error;
      }
      // Fallback for Windows transient rename locks after temp cleanup
      await writeFile(targetFile, payload, "utf-8");
    }
  }

  private async readStoreUnlocked(): Promise<StoreData> {
    const existing = await readStoreFileIfExists(this.activeStoreFile);
    if (existing) {
      return existing;
    }

    const initial =
      this.activeStoreFile === PRIMARY_STORE_FILE
        ? { invitation: { ...DEFAULT_INVITATION }, rsvps: [] }
        : await readBundledSeedStore();

    await this.writeStoreUnlocked(initial);
    return initial;
  }

  private async readStore(): Promise<StoreData> {
    const existing = await readStoreFileIfExists(this.activeStoreFile);
    if (existing) {
      return existing;
    }
    return this.runSerialized(() => this.readStoreUnlocked());
  }

  private async writeStoreUnlocked(data: StoreData): Promise<void> {
    try {
      await this.writeFileSafely(this.activeStoreFile, data);
    } catch (error) {
      // Vercel /var/task is read-only; fall back to /tmp when no cloud DB is configured
      if (this.activeStoreFile === PRIMARY_STORE_FILE && isReadOnlyFsError(error)) {
        this.activeStoreFile = FALLBACK_STORE_FILE;
        await this.writeFileSafely(this.activeStoreFile, data);
        return;
      }
      throw error;
    }
  }

  private runSerialized<T>(task: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(task, task);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async getInvitation(): Promise<InvitationData> {
    const store = await this.readStore();
    return store.invitation;
  }

  async updateInvitation(patch: InvitationUpdateInput): Promise<InvitationData> {
    return this.runSerialized(async () => {
      const store = await this.readStoreUnlocked();
      const merged: InvitationData = normalizeInvitation({
        ...store.invitation,
        ...patch,
        updatedAt: new Date().toISOString(),
      });
      await this.writeStoreUnlocked({
        ...store,
        invitation: merged,
      });
      return merged;
    });
  }

  async listRsvps(): Promise<RsvpEntry[]> {
    const store = await this.readStore();
    return store.rsvps;
  }

  async createRsvp(input: RsvpCreateInput): Promise<RsvpEntry> {
    const entry = buildRsvpEntry(input);
    return this.runSerialized(async () => {
      const store = await this.readStoreUnlocked();
      const updatedRsvps = [entry, ...store.rsvps];
      await this.writeStoreUnlocked({
        ...store,
        rsvps: updatedRsvps,
      });
      return entry;
    });
  }

  async deleteRsvp(id: string): Promise<boolean> {
    const cleanId = sanitizeString(id, 64);
    if (!cleanId) return false;
    return this.runSerialized(async () => {
      const store = await this.readStoreUnlocked();
      const nextRsvps = store.rsvps.filter((item) => item.id !== cleanId);
      if (nextRsvps.length === store.rsvps.length) {
        return false;
      }
      await this.writeStoreUnlocked({
        ...store,
        rsvps: nextRsvps,
      });
      return true;
    });
  }
}

interface UpstashConfig {
  url: string;
  token: string;
}

function getUpstashConfig(): UpstashConfig | null {
  const directPairs: Array<[string | undefined, string | undefined]> = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];

  for (const [rawUrl, rawToken] of directPairs) {
    const url = rawUrl?.trim().replace(/\/+$/, "");
    const token = rawToken?.trim();
    if (url && token) {
      return { url, token };
    }
  }

  // Support custom Vercel Storage / Marketplace prefixes (e.g. THIEPMOI_KV_REST_API_URL)
  for (const [key, value] of Object.entries(process.env)) {
    if (!value) continue;
    const matchesPattern =
      /^([A-Z0-9_]+?)_(REDIS_)?REST_API_URL$/.test(key) ||
      /^([A-Z0-9_]+?)_REDIS_REST_URL$/.test(key);
    if (!matchesPattern) continue;

    const tokenKey = key.replace(/_URL$/, "_TOKEN");
    const url = value.trim().replace(/\/+$/, "");
    const token = process.env[tokenKey]?.trim();
    if (url && token && /^https?:\/\//i.test(url)) {
      return { url, token };
    }
  }

  return null;
}

class UpstashRestStoreAdapter implements InvitationStoreAdapter {
  constructor(private readonly config: UpstashConfig) {}

  private async command<T>(args: Array<string | number>): Promise<T> {
    const response = await fetch(this.config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as {
      result?: T;
      error?: string;
    } | null;

    if (!response.ok || payload?.error) {
      throw new Error(
        payload?.error || `Upstash REST request failed (${response.status}).`
      );
    }

    return payload?.result as T;
  }

  async getInvitation(): Promise<InvitationData> {
    const raw = await this.command<string | null>(["GET", INVITATION_REDIS_KEY]);
    if (typeof raw === "string" && raw.trim()) {
      try {
        const parsed = JSON.parse(raw) as Partial<InvitationData>;
        return normalizeInvitation(parsed);
      } catch {
        // Re-seed below when stored JSON is malformed
      }
    }

    const seed = await readBundledSeedStore();
    const setArgs: Array<string | number> = [
      "SET",
      INVITATION_REDIS_KEY,
      JSON.stringify(seed.invitation),
    ];
    if (raw === null) {
      setArgs.push("NX");
    }
    await this.command(setArgs);
    return seed.invitation;
  }

  async updateInvitation(patch: InvitationUpdateInput): Promise<InvitationData> {
    const current = await this.getInvitation();
    const merged: InvitationData = normalizeInvitation({
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
    await this.command([
      "SET",
      INVITATION_REDIS_KEY,
      JSON.stringify(merged),
    ]);
    return merged;
  }

  async listRsvps(): Promise<RsvpEntry[]> {
    const rawItems = await this.command<unknown>([
      "LRANGE",
      RSVPS_REDIS_KEY,
      0,
      -1,
    ]);
    if (!Array.isArray(rawItems)) return [];
    const entries: unknown[] = [];
    for (const item of rawItems) {
      if (typeof item !== "string") continue;
      try {
        entries.push(JSON.parse(item));
      } catch {
        // Ignore malformed entry
      }
    }
    return normalizeRsvps(entries);
  }

  async createRsvp(input: RsvpCreateInput): Promise<RsvpEntry> {
    const entry = buildRsvpEntry(input);
    await this.command(["LPUSH", RSVPS_REDIS_KEY, JSON.stringify(entry)]);
    return entry;
  }

  async deleteRsvp(id: string): Promise<boolean> {
    const cleanId = sanitizeString(id, 64);
    if (!cleanId) return false;
    const rawItems = await this.command<unknown>([
      "LRANGE",
      RSVPS_REDIS_KEY,
      0,
      -1,
    ]);
    if (!Array.isArray(rawItems)) return false;

    let removed = false;
    for (const item of rawItems) {
      if (typeof item !== "string") continue;
      try {
        const parsed = JSON.parse(item) as Partial<RsvpEntry>;
        if (parsed?.id === cleanId) {
          const count = await this.command<number>([
            "LREM",
            RSVPS_REDIS_KEY,
            0,
            item,
          ]);
          if (typeof count === "number" && count > 0) {
            removed = true;
          }
        }
      } catch {
        // Ignore malformed entry
      }
    }
    return removed;
  }
}

const upstashConfig = getUpstashConfig();

export function getStorageStatus(): {
  mode: "upstash" | "file" | "ephemeral";
  persistent: boolean;
} {
  if (upstashConfig) {
    return { mode: "upstash", persistent: true };
  }
  return isServerlessRuntime()
    ? { mode: "ephemeral", persistent: false }
    : { mode: "file", persistent: true };
}

export const invitationStore: InvitationStoreAdapter = upstashConfig
  ? new UpstashRestStoreAdapter(upstashConfig)
  : new JsonFileStoreAdapter();
