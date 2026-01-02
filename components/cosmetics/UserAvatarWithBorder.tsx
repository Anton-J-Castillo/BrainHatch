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
    <div
      className={cn(
        "relative inline-flex items-center justify-center aspect-square",
        className
      )}
    >
      {/* 1. Underlying Avatar - Sized to fit perfectly inside the ring */}
      <div className="w-[84%] h-[84%] rounded-full overflow-hidden shrink-0">
        <Avatar className="w-full h-full">
          <AvatarImage
            src={src || undefined}
            alt={alt}
            className="object-cover"
          />
          <AvatarFallback>{fallback}</AvatarFallback>
        </Avatar>
      </div>

      {/* 2. Border "Donut" Overlay */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-none z-10",
          borderUrl.includes("neon-pulse") && "animate-spin-slow"
        )}
        style={{
          // Aggressively mask out the center (where the avatar is)
          // AND mask out the corners of the square image.
          // This creates a clean transparent "donut" even if the image is an opaque square.
          maskImage:
            "radial-gradient(circle, transparent 34%, black 35%, black 47%, transparent 48%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 34%, black 35%, black 47%, transparent 48%)",
        }}
      >
        <Image
          src={borderUrl}
          alt="Border"
          fill
          className="object-contain scale-110" // Slight boost to cover any thin gaps
        />
      </div>
    </div>
  );
}
