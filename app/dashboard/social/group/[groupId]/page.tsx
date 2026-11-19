import { redirect } from "next/navigation";

export default async function LegacyGroupHomePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  redirect(`/study-groups/${groupId}`);
}
