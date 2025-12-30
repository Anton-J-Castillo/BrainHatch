import { auth } from "@/lib/auth";
import { AuthTabs } from "./_components/AuthTabs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect("/");
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <AuthTabs />
    </div>
  );
}
