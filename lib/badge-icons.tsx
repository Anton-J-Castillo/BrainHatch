import * as TablerIcons from "@tabler/icons-react";
import * as LucideIcons from "lucide-react";
import { ComponentType } from "react";

export const badgeIcons = [
  { name: "None", value: null },
  // Tabler Icons
  { name: "Shield", value: "IconShield" },
  { name: "Certificate", value: "IconCertificate" },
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
  { name: "School", value: "IconSchool" },
  // Lucide Icons
  { name: "Sword", value: "Sword" },
  { name: "Ghost", value: "Ghost" },
  { name: "Skull", value: "Skull" },
  { name: "Gem", value: "Gem" },
  { name: "Crown (Lucide)", value: "Crown" },
  { name: "Music", value: "Music" },
  { name: "Gamepad", value: "Gamepad2" },
  { name: "Coffee", value: "Coffee" },
  { name: "Pizza", value: "Pizza" },
  { name: "Moon", value: "Moon" },
  { name: "Sun", value: "Sun" },
  { name: "Cloud", value: "Cloud" },
  { name: "Ghost", value: "Ghost" },
  { name: "Leaf", value: "Leaf" },
  { name: "Target", value: "Target" },
] as const;

export function getBadgeIcon(
  iconName: string | null | undefined
): ComponentType<{ className?: string }> | null {
  if (!iconName) return null;

  // Try Tabler first
  const TablerIcon = (
    TablerIcons as unknown as Record<
      string,
      ComponentType<{ className?: string }>
    >
  )[iconName];
  if (TablerIcon) return TablerIcon;

  // Try Lucide
  const LucideIcon = (
    LucideIcons as unknown as Record<
      string,
      ComponentType<{ className?: string }>
    >
  )[iconName];
  if (LucideIcon) return LucideIcon;

  return null;
}
