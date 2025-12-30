import * as TablerIcons from "@tabler/icons-react";
import { ComponentType } from "react";

export const badgeIcons = [
  { name: "None", value: null },
  { name: "Shield", value: "IconShield" },
  { name: "Certificate", value: "IconCertificate" },
  { name: "Square Plus", value: "IconSquarePlus" },
  { name: "Star", value: "IconStar" },
  { name: "Crown", value: "IconCrown" },
  { name: "Trophy", value: "IconTrophy" },
  { name: "Award", value: "IconAward" },
  { name: "Medal", value: "IconMedal" },
  { name: "Flame", value: "IconFlame" },
  { name: "Heart", value: "IconHeart" },
  { name: "Diamond", value: "IconDiamond" },
  { name: "Sparkles", value: "IconSparkles" },
  { name: "Rocket", value: "IconRocket" },
  { name: "Zap", value: "IconBolt" },
  { name: "Check", value: "IconCheck" },
  { name: "Badge", value: "IconBadge" },
  { name: "User", value: "IconUser" },
  { name: "Users", value: "IconUsers" },
  { name: "Book", value: "IconBook" },
  { name: "School", value: "IconSchool" },
] as const;

export function getBadgeIcon(iconName: string | null | undefined): ComponentType<{ className?: string }> | null {
  if (!iconName) return null;
  
  const IconComponent = (TablerIcons as any)[iconName] as ComponentType<{ className?: string }> | undefined;
  return IconComponent || null;
}

