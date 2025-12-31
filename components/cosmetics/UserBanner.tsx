import Image from "next/image";
import { cn } from "@/lib/utils";

interface UserBannerProps {
  bannerUrl?: string | null;
  className?: string;
  children?: React.ReactNode;
  opacity?: number;
}

export function UserBanner({
  bannerUrl,
  className,
  children,
  opacity = 0.4,
}: UserBannerProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden transition-all duration-500",
        !bannerUrl && "bg-muted/30",
        className
      )}
    >
      {bannerUrl && (
        <div className="absolute inset-0 z-0">
          <Image
            src={bannerUrl}
            alt="Banner"
            fill
            className="object-cover"
            style={{ opacity }}
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent pointer-events-none" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
