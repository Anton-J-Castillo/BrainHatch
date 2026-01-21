"use client";

import {
  toggleCreatorStatus,
  toggleTutorStatus,
} from "@/app/actions/admin-users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  ShieldCheck,
  ShieldX,
  GraduationCap,
  UserX,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
  image: string | null;
  canCreateCourses: boolean;
  role: string | null;
  tutorProfile: { id: string } | null;
}

interface UserCardProps {
  user: User;
  roleType: "creator" | "tutor";
}

export function UserCard({ user, roleType }: UserCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isCreator, setIsCreator] = useState(user.canCreateCourses);
  const [isTutor, setIsTutor] = useState(!!user.tutorProfile);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (roleType === "creator") {
        const result = await toggleCreatorStatus(user.id);
        if (result.success) {
          setIsCreator(result.newStatus);
          toast.success(
            `User ${result.newStatus ? "verified" : "unverified"} as creator`,
          );
        }
      } else {
        const result = await toggleTutorStatus(user.id);
        if (result.success) {
          setIsTutor(result.newStatus);
          toast.success(
            `User ${result.newStatus ? "verified" : "removed"} as tutor`,
          );
        }
      }
    } catch {
      toast.error("Failed to update user status");
    } finally {
      setIsLoading(false);
    }
  };

  const isActive = roleType === "creator" ? isCreator : isTutor;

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
          variant={isActive ? "destructive" : "default"}
          size="sm"
          onClick={handleToggle}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isActive ? (
            <>
              {roleType === "creator" ? (
                <ShieldX className="h-4 w-4 mr-2" />
              ) : (
                <UserX className="h-4 w-4 mr-2" />
              )}
              Revoke Access
            </>
          ) : (
            <>
              {roleType === "creator" ? (
                <ShieldCheck className="h-4 w-4 mr-2" />
              ) : (
                <GraduationCap className="h-4 w-4 mr-2" />
              )}
              {roleType === "creator" ? "Verify Creator" : "Verify Tutor"}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
