import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";
import { UserSearch } from "./_components/UserSearch";

export default function AddFriendsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/social">
            <IconChevronLeft className="size-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Find Users</h1>
          <p className="text-muted-foreground text-sm">
            Search for people to add as friends.
          </p>
        </div>
      </div>

      <Card className="border-none shadow-md">
        <CardContent className="p-6">
          <UserSearch />
        </CardContent>
      </Card>
    </div>
  );
}
