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
  { name: "Book", value: "IconBook" },
  { name: "Flash", value: "IconFlash" },
  { name: "Target", value: "IconTarget" },
  { name: "Hammer", value: "IconHammer" },
  { name: "Axe", value: "IconAxe" },
  { name: "Sword (Tabler)", value: "IconSword" },
  { name: "Wand", value: "IconWand" },
  { name: "Mood Smile", value: "IconMoodSmile" },
  { name: "Mood Heart", value: "IconMoodHeart" },
  { name: "Ghost (Tabler)", value: "IconGhost" },
  { name: "Skull (Tabler)", value: "IconSkull" },
  { name: "Ninja", value: "IconNinja" },
  { name: "Robot", value: "IconRobot" },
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
  { name: "Leaf", value: "Leaf" },
  { name: "Target (Lucide)", value: "Target" },
  { name: "Brain", value: "Brain" },
  { name: "Lightbulb", value: "Lightbulb" },
  { name: "Graduation Cap", value: "GraduationCap" },
  { name: "Code", value: "Code" },
  { name: "Terminal", value: "Terminal" },
  { name: "Eye", value: "Eye" },
  { name: "Infinity", value: "Infinity" },
  { name: "Atom", value: "Atom" },
  { name: "Microscope", value: "Microscope" },
  { name: "Telescope", value: "Telescope" },
  { name: "Cloud Rain", value: "CloudRain" },
  { name: "Cloud Snow", value: "CloudSnow" },
  { name: "Cherry", value: "Cherry" },
  { name: "Apple", value: "Apple" },
  { name: "Car", value: "Car" },
  { name: "Plane", value: "Plane" },
  { name: "Ship", value: "Ship" },
  { name: "Anchor", value: "Anchor" },
  { name: "Compass", value: "Compass" },
  { name: "Map", value: "Map" },
  { name: "Compass", value: "Compass" },
] as const;

export function getBadgeIcon(
  iconName: string | null | undefined
): ComponentType<{ className?: string; style?: React.CSSProperties }> | null {
  if (!iconName) return null;

  // Try Tabler first
  const TablerIcon = (
    TablerIcons as unknown as Record<
      string,
      ComponentType<{ className?: string; style?: React.CSSProperties }>
    >
  )[iconName];
  if (TablerIcon) return TablerIcon;

  // Try Lucide
  const LucideIcon = (
    LucideIcons as unknown as Record<
      string,
      ComponentType<{ className?: string; style?: React.CSSProperties }>
    >
  )[iconName];
  if (LucideIcon) return LucideIcon;

  return null;
}
