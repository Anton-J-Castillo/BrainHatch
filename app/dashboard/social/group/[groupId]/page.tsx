import { getGroupData } from "../../actions";
import GroupHomeClient from "./_components/GroupHomeClient";

export default async function GroupHomePage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const group = (await getGroupData(groupId)) as any;

  if (!group) return null;

  return <GroupHomeClient group={group} />;
}
