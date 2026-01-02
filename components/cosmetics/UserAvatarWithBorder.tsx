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
      {/* 1. Underlying Avatar - Sized to fill the border ring area */}
      <div className="w-[94%] h-[94%] rounded-full overflow-hidden shrink-0">
        <Avatar className="w-full h-full">
          <AvatarImage
            src={src || undefined}
            alt={alt}
            className="object-cover"
          />
          <AvatarFallback>{fallback}</AvatarFallback>
        </Avatar>
      </div>

      {/* 2. Border Overlay - With aggressive "Ring Mask" to kill fake transparency */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-none z-10",
          borderUrl.includes("neon-pulse") && "animate-spin-slow"
        )}
      >
        <Image
          src={borderUrl}
          alt="Border"
          fill
          className="object-contain"
          style={{
            // This mask creates a sharp ring to hide everything else.
            // The "Golden Legacy" ring is roughly 44% - 48.5% radius.
            // We make the center transparent hole LARGER to push up to the gold.
            maskImage:
              "radial-gradient(circle at center, transparent 43.5%, black 44%, black 48.5%, transparent 49%)",
            WebkitMaskImage:
              "radial-gradient(circle at center, transparent 43.5%, black 44%, black 48.5%, transparent 49%)",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
    </div>
  );
}
