import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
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

const STORE_FILE = path.join(process.cwd(), "data", "store.json");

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

class JsonFileStoreAdapter implements InvitationStoreAdapter {
  private writeQueue: Promise<void> = Promise.resolve();

  private async ensureDirectory(): Promise<void> {
    await mkdir(path.dirname(STORE_FILE), { recursive: true });
  }

  private async readStore(): Promise<StoreData> {
    await this.ensureDirectory();
    try {
      const content = await readFile(STORE_FILE, "utf-8");
      const parsed = JSON.parse(content) as Partial<StoreData>;
      return {
        invitation: normalizeInvitation(parsed.invitation),
        rsvps: normalizeRsvps(parsed.rsvps),
      };
    } catch {
      const initial: StoreData = {
        invitation: { ...DEFAULT_INVITATION },
        rsvps: [],
      };
      await this.writeStoreUnlocked(initial);
      return initial;
    }
  }

  private async writeStoreUnlocked(data: StoreData): Promise<void> {
    await this.ensureDirectory();
    const tmpFile = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(tmpFile, JSON.stringify(data, null, 2), "utf-8");
    await rename(tmpFile, STORE_FILE);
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
      const store = await this.readStore();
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
    if (!isValidChoice(input.choice)) {
      throw new Error("Lựa chọn hồi đáp không hợp lệ.");
    }
    return this.runSerialized(async () => {
      const store = await this.readStore();
      const entry: RsvpEntry = {
        id: randomUUID(),
        guestName:
          sanitizeString(input.guestName, 100) || "Khách mời ẩn danh",
        choice: input.choice,
        note: sanitizeString(input.note, 400),
        createdAt: new Date().toISOString(),
      };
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
      const store = await this.readStore();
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

export const invitationStore: InvitationStoreAdapter = new JsonFileStoreAdapter();
