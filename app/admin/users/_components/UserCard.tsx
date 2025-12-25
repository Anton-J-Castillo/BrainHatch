"use client";

import { toggleCreatorStatus } from "@/app/actions/admin-users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ShieldCheck, ShieldX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
  image: string | null;
  canCreateCourses: boolean;
  role: string | null;
}

export function UserCard({ user }: { user: User }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isCreator, setIsCreator] = useState(user.canCreateCourses);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      const result = await toggleCreatorStatus(user.id);
      if (result.success) {
        setIsCreator(result.newStatus);
        toast.success(
          `User ${result.newStatus ? "verified" : "unverified"} as creator`
        );
      }
    } catch (error) {
      toast.error("Failed to update user status");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src={user.image || ""} />
            <AvatarFallback>{user.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <Button
          variant={isCreator ? "destructive" : "default"}
          size="sm"
          onClick={handleToggle}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isCreator ? (
            <>
              <ShieldX className="h-4 w-4 mr-2" />
              Revoke Access
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 mr-2" />
              Verify Creator
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
