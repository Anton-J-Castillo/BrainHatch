"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  IconAward,
  IconCertificate,
  IconHourglass,
  IconCalendar,
  IconSchool,
  TablerIcon,
} from "@tabler/icons-react";
import { format } from "date-fns";
import { useMemo } from "react";
import Image from "next/image";

interface CourseCertificateProps {
  courseTitle: string;
  userName: string;
  completedAt: Date;
  duration: number;
  category: string;
  level: string;
  className?: string;
  isPreview?: boolean;
}

const categoryStyles: Record<
  string,
  { primary: string; secondary: string; accent: string; icon: TablerIcon }
> = {
  Technology: {
    primary: "border-blue-500",
    secondary: "bg-blue-50 text-blue-700",
    accent: "bg-blue-600",
    icon: IconAward,
  },
  Business: {
    primary: "border-emerald-500",
    secondary: "bg-emerald-50 text-emerald-700",
    accent: "bg-emerald-600",
    icon: IconCertificate,
  },
  Design: {
    primary: "border-purple-500",
    secondary: "bg-purple-50 text-purple-700",
    accent: "bg-purple-600",
    icon: IconAward,
  },
  Marketing: {
    primary: "border-orange-500",
    secondary: "bg-orange-50 text-orange-700",
    accent: "bg-orange-600",
    icon: IconAward,
  },
  Default: {
    primary: "border-primary",
    secondary: "bg-primary/5 text-primary",
    accent: "bg-primary",
    icon: IconSchool,
  },
};

export const CourseCertificate: React.FC<CourseCertificateProps> = ({
  courseTitle,
  userName,
  completedAt,
  duration,
  category,
  level,
  className,
  isPreview,
}) => {
  const [mounted, setMounted] = React.useState(false);
  const style = categoryStyles[category] || categoryStyles.Default;
  const Icon = style.icon;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const displayUserName = useMemo(
    () => (isPreview ? "Scholar Name" : userName),
    [isPreview, userName]
  );

  // Use a stable date for previews to avoid hydration mismatch
  const displayDate = useMemo(
    () => (isPreview ? new Date(0) : completedAt),
    [isPreview, completedAt]
  );

  const certId = useMemo(() => {
    if (!mounted && isPreview) return "BH-XXXXXX"; // Stable placeholder during hydration
    const seed = `${displayUserName}-${courseTitle}-${displayDate.getTime()}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    return `BH-${Math.abs(hash).toString(36).toUpperCase()}`;
  }, [displayUserName, courseTitle, displayDate, mounted, isPreview]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border-4 md:border-8 p-6 md:p-12 shadow-2xl transition-all duration-500 hover:scale-[1.02] bg-white dark:bg-slate-900 mx-auto max-w-4xl h-fit",
        style.primary,
        className
      )}
    >
      {/* Background Ornaments */}
      <div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -left-20 -bottom-20 size-64 rounded-full bg-primary/5 blur-3xl" />

      {/* Decorative Border */}
      <div className="absolute inset-2 md:inset-4 border-2 border-dashed border-muted rounded-2xl pointer-events-none opacity-40" />

      <div className="relative z-10 flex flex-col items-center text-center space-y-4 md:space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black italic tracking-widest uppercase",
              style.secondary
            )}
          >
            <IconCertificate className="size-4" />
            {isPreview ? "Certificate Preview" : "Official Certification"}
          </div>
          <div className="space-y-4">
            {isPreview && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-12 pointer-events-none opacity-[0.03] select-none scale-150">
                <div className="text-[120px] font-black italic uppercase whitespace-nowrap">
                  PREVIEW ONLY • PREVIEW ONLY
                </div>
              </div>
            )}
            <p className="text-sm font-bold tracking-[0.2em] text-muted-foreground uppercase">
              Platform for Advanced Learning
            </p>
          </div>
        </div>

        <Separator label="of completion" />

        {/* Recipient */}
        <div className="space-y-2 md:space-y-4">
          <p className="text-sm md:text-lg font-medium text-muted-foreground italic">
            This is to certify that
          </p>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold bg-linear-to-r from-foreground to-muted-foreground bg-clip-text text-transparent underline decoration-primary/30 decoration-2 md:decoration-4 underline-offset-4 md:underline-offset-8">
            {displayUserName}
          </h2>
          <p className="max-w-md text-xs md:text-base text-muted-foreground font-medium italic">
            has successfully fulfilled all requirements and completed the
            comprehensive course on
          </p>
        </div>

        {/* Course Info */}
        <div className="space-y-2 md:space-y-3">
          <h3 className="text-xl md:text-3xl font-black italic tracking-tight uppercase">
            {courseTitle}
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <Badge
              icon={<IconHourglass size={14} />}
              label={`${duration} Hours`}
            />
            <Badge
              icon={<IconCalendar size={14} />}
              label={format(completedAt, "PPP")}
            />
            <Badge icon={<Icon size={14} />} label={category} />
            <Badge label={level} />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 md:mt-8 flex w-full items-end justify-between border-t border-muted/30 pt-4 md:pt-8 gap-2">
          <div className="text-left space-y-1">
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {isPreview ? "Issued on" : "Certified on"}
            </p>
            <p className="text-xs md:text-sm font-black italic whitespace-nowrap">
              {format(displayDate, "MMM d, yyyy")}
            </p>
          </div>

          <div className="relative size-16 md:size-32 -mb-2 md:-mb-4 shrink-0">
            <Image
              src="/BrainHatchLogo2.png"
              alt="BrainHatch Seal"
              fill
              className="object-contain"
            />
          </div>

          <div className="text-right space-y-1">
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Certificate ID
            </p>
            <p className="font-mono text-[8px] md:text-[10px] text-muted-foreground uppercase break-all max-w-[80px] md:max-w-none">
              {certId}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Separator = ({ label }: { label: string }) => (
  <div className="flex w-full items-center gap-4 py-4">
    <div className="h-0.5 flex-1 bg-muted/40" />
    <span className="text-xs font-black italic tracking-[0.3em] text-muted-foreground uppercase whitespace-nowrap">
      {label}
    </span>
    <div className="h-0.5 flex-1 bg-muted/40" />
  </div>
);

const Badge = ({ icon, label }: { icon?: React.ReactNode; label: string }) => (
  <div className="flex items-center gap-1.5 rounded-lg border bg-muted/10 px-3 py-1.5 font-bold text-xs tracking-tight transition-colors hover:bg-muted/20">
    {icon}
    {label}
  </div>
);
