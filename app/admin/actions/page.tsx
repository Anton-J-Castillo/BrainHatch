import { AdminNotificationForm } from "@/components/admin/AdminNotificationForm";

import { UserSearch } from "@/app/admin/users/_components/UserSearch";

export default function AdminActionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Actions</h1>
      <div className="flex flex-col md:flex-row gap-6 flex-wrap">
        <AdminNotificationForm className="flex-1 w-full max-w-md h-full" />

        <div className="flex-1 w-full max-w-md p-6 border rounded-lg shadow-sm bg-card h-full">
          <h3 className="text-lg font-semibold mb-4">Manage Creators</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Search for users and verify them to allow course creation.
          </p>
          <UserSearch />
        </div>
      </div>
    </div>
  );
}
