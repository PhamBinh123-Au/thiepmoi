import { connection } from "next/server";
import { Suspense } from "react";
import { InvitationExperience } from "@/components/invitation/InvitationExperience";
import { invitationStore } from "@/lib/store";

interface HomePageProps {
  searchParams: Promise<{ guest?: string | string[] }>;
}

async function InvitationLoader({ searchParams }: HomePageProps) {
  await connection();
  const [invitation, resolvedParams] = await Promise.all([
    invitationStore.getInvitation(),
    searchParams,
  ]);

  const rawGuest = resolvedParams?.guest;
  const guestName = Array.isArray(rawGuest)
    ? (rawGuest[0] ?? "").trim()
    : (rawGuest ?? "").trim();

  return (
    <InvitationExperience
      invitation={invitation}
      guestName={guestName.slice(0, 100)}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={null}>
      <InvitationLoader searchParams={searchParams} />
    </Suspense>
  );
}
