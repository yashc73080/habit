import { notFound } from "next/navigation";

import { GroupPage } from "@/components/group-page";
import { getGroupData } from "@/lib/queries";

export default async function GroupRoute({ params }: { params: { groupId: string } }) {
  const group = await getGroupData(params.groupId);

  if (!group) {
    notFound();
  }

  return <GroupPage group={group} />;
}
