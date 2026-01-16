import { redirect } from "next/navigation";

export default function ForumsPage() {
  redirect("/dashboard/social?tab=forums");
}
