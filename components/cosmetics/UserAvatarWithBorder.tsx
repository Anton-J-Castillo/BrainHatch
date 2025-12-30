import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarWithBorderProps {
  src?: string | null;
  alt?: string;
  borderUrl?: string | null;
  className?: string;
  fallback?: string;
}

export function UserAvatarWithBorder({
  src,
  alt = "Avatar",
  borderUrl,
  className,
  fallback = "U",
}: UserAvatarWithBorderProps) {
  if (!borderUrl) {
    return (
      <Avatar className={className}>
        <AvatarImage src={src || undefined} alt={alt} />
        <AvatarFallback>{fallback}</AvatarFallback>
      </Avatar>
    );
  }

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Border Image */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <Image src={borderUrl} alt="Border" fill className="object-contain" />
      </div>

      {/* Avatar */}
      <Avatar className="w-full h-full">
        <AvatarImage src={src || undefined} alt={alt} />
        <AvatarFallback>{fallback}</AvatarFallback>
      </Avatar>
    </div>
  );
}
