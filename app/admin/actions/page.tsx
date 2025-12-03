import { AdminNotificationForm } from "@/components/admin/AdminNotificationForm";

export default function AdminActionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Actions</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <AdminNotificationForm />
        {/* Future admin actions can go here */}
      </div>
    </div>
  );
}
