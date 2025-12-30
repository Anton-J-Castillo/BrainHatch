import Image from "next/image";
import { cn } from "@/lib/utils";

interface UserBannerProps {
  bannerUrl?: string | null;
  className?: string;
  children?: React.ReactNode;
}

export function UserBanner({
  bannerUrl,
  className,
  children,
}: UserBannerProps) {
  if (!bannerUrl) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={bannerUrl}
        alt="Banner"
        fill
        className="object-cover absolute inset-0 opacity-30"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
