export type RsvpChoice = "Tôi đồng ý" | "Suy nghĩ";

export interface InvitationData {
  headerLabel: string;
  eventTitle: string;
  inviterName: string;
  invitationMessage: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  monogram: string;
  shortNote: string;
  updatedAt: string;
}

export type InvitationUpdateInput = Partial<Omit<InvitationData, "updatedAt">>;

export interface RsvpEntry {
  id: string;
  guestName: string;
  choice: RsvpChoice;
  note: string;
  createdAt: string;
}

export interface RsvpCreateInput {
  guestName?: string;
  choice: RsvpChoice;
  note?: string;
}

export interface StoreData {
  invitation: InvitationData;
  rsvps: RsvpEntry[];
}

/**
 * Abstract persistence interface so local JSON file storage can be swapped
 * cleanly for Supabase/PostgreSQL in serverless deployments.
 */
export interface InvitationStoreAdapter {
  getInvitation(): Promise<InvitationData>;
  updateInvitation(patch: InvitationUpdateInput): Promise<InvitationData>;
  listRsvps(): Promise<RsvpEntry[]>;
  createRsvp(input: RsvpCreateInput): Promise<RsvpEntry>;
  deleteRsvp(id: string): Promise<boolean>;
}
