import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getGroupData } from "../../../actions";
import { Button } from "@/components/ui/button";
import { IconExternalLink, IconVideo } from "@tabler/icons-react";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const group = (await getGroupData(groupId)) as any;

  if (!group) return null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8">
      <div className="p-6 bg-primary/10 rounded-full">
        <IconVideo className="size-16 text-primary" />
      </div>

      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-bold">Group Video Call</h1>
        <p className="text-muted-foreground leading-relaxed">
          Collaborate in real-time with your study group members. Click below to
          launch the video call session.
        </p>
      </div>

      {group.zoomLink ? (
        <div className="flex flex-col gap-4 w-full max-w-sm">
          <Button size="lg" className="h-16 text-lg gap-3" asChild>
            <a href={group.zoomLink} target="_blank" rel="noopener noreferrer">
              Join Call Now
              <IconExternalLink className="size-5" />
            </a>
          </Button>
          <p className="text-xs text-muted-foreground">
            Using external link: {group.zoomLink}
          </p>
        </div>
      ) : (
        <div className="p-8 bg-muted rounded-2xl border border-dashed text-muted-foreground flex flex-col items-center gap-4">
          <p>No meeting link has been set for this group yet.</p>
          {group.creatorId ===
            (await auth.api.getSession({ headers: await headers() }))?.user
              .id && (
            <Button variant="outline" asChild>
              <a href={`/dashboard/social/group/${groupId}/settings`}>
                Add Link in Settings
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
