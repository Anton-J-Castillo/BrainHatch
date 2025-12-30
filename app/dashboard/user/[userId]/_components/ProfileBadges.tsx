"use client";

import { Badge } from "@/components/ui/badge";
import {
  IconShield,
  IconCertificate,
  IconSquarePlus,
} from "@tabler/icons-react";

interface ProfileBadgesProps {
  isAdmin?: boolean;
  isTutor?: boolean;
  isCreator?: boolean;
  className?: string;
}

export function ProfileBadges({
  isAdmin,
  isTutor,
  isCreator,
  className = "",
}: ProfileBadgesProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {isAdmin && (
        <Badge
          variant="secondary"
          className="bg-red-500/10 text-red-500 border-red-500/20 gap-1 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
        >
          <IconShield className="size-3" />
          Admin
        </Badge>
      )}
      {isTutor && (
        <Badge
          variant="secondary"
          className="bg-blue-500/10 text-blue-500 border-blue-500/20 gap-1 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
        >
          <IconCertificate className="size-3" />
          Tutor
        </Badge>
      )}
      {isCreator && (
        <Badge
          variant="secondary"
          className="bg-green-500/10 text-green-500 border-green-500/20 gap-1 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
        >
          <IconSquarePlus className="size-3" />
          Creator
        </Badge>
      )}
    </div>
  );
}
