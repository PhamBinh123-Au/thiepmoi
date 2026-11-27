import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageStatus, invitationStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Quản Trị Thiệp Mời | /admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminLoader() {
  await connection();
  const storageStatus = getStorageStatus();
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return (
      <AdminDashboard
        initialAuthenticated={false}
        initialInvitation={null}
        initialRsvps={[]}
        initialStoragePersistent={storageStatus.persistent}
      />
    );
  }

  const [invitation, rsvps] = await Promise.all([
    invitationStore.getInvitation(),
    invitationStore.listRsvps(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={true}
      initialInvitation={invitation}
      initialRsvps={rsvps}
      initialStoragePersistent={storageStatus.persistent}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoader />
    </Suspense>
  );
}
