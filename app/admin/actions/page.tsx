import { AdminNotificationForm } from "@/components/admin/AdminNotificationForm";
import { UserManagement } from "@/app/admin/users/_components/UserManagement";
import { GivePetForm } from "@/app/admin/users/_components/GivePetForm";

export default function AdminActionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Actions</h1>
      <div className="flex flex-col md:flex-row gap-6 flex-wrap">
        <AdminNotificationForm className="flex-1 w-full max-w-md h-full" />

        <div className="flex-1 w-full max-w-md p-6 border rounded-lg shadow-sm bg-card h-full">
          <h3 className="text-lg font-semibold mb-4">Manage Users</h3>
          <UserManagement />
        </div>

        <div className="flex-1 w-full max-w-md p-6 border rounded-lg shadow-sm bg-card h-full">
          <h3 className="text-lg font-semibold mb-4">Give Pet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Give a pet to any user by their ID.
          </p>
          <GivePetForm />
        </div>
      </div>
    </div>
  );
}
