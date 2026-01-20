import { PublicCourseType } from "@/app/data/course/get-all-courses";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { cn } from "@/lib/utils";
import { DollarSign, School, TimerIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface iAppProps {
  data: PublicCourseType;
}

export function PublicCourseCard({ data }: iAppProps) {
  const thumbnailUrl = useConstructUrl(data.fileKey);
  return (
    <Card className="group relative py-0 gap-0">
      <div className="absolute top-2 right-2 z-10 flex gap-2">
        <Badge
          variant={data.type === "USER_MADE" ? "secondary" : "default"}
          className={cn(
            "shrink-0",
            data.type === "USER_MADE"
              ? "bg-blue-600 hover:bg-blue-700 text-white border-transparent"
              : "bg-purple-600 hover:bg-purple-700 text-white border-transparent",
          )}
        >
          {data.type === "USER_MADE" ? "Community" : "Original"}
        </Badge>
        <Badge
          className={cn(
            "shrink-0",
            data.level === "Beginner" &&
              "bg-green-600 hover:bg-green-700 text-white border-transparent",
            data.level === "Intermediate" &&
              "bg-orange-600 hover:bg-orange-700 text-white border-transparent",
            data.level === "Advanced" &&
              "bg-red-600 hover:bg-red-700 text-white border-transparent",
          )}
        >
          {data.level}
        </Badge>
      </div>

      <div className="relative w-full aspect-video overflow-hidden rounded-t-xl bg-muted/20">
        {thumbnailUrl.toLowerCase().endsWith(".html") ? (
          <iframe
            src={thumbnailUrl}
            className="w-full h-full object-cover pointer-events-none border-none"
            title="Course Thumbnail"
            sandbox="allow-scripts allow-same-origin"
            tabIndex={-1}
          />
        ) : (
          <Image
            width={600}
            height={400}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={thumbnailUrl}
            alt="Thumbnail Image of Course"
          />
        )}
      </div>

      {/* Author Badge (Top Left) - Only for Community */}
      {data.type === "USER_MADE" && data.user && (
        <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-full text-[10px] font-medium border border-white/10 z-10">
          <Avatar className="size-4 border border-white/20 shrink-0">
            <AvatarImage
              src={data.user.image ?? "/default-avatar.png"}
              alt={data.user.name ?? "Author"}
            />
            <AvatarFallback className="text-[6px]">
              {data.user.name?.charAt(0) ?? "A"}
            </AvatarFallback>
          </Avatar>
          <span className="max-w-[80px] truncate">{data.user.name}</span>
        </div>
      )}

      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-2 mb-2">
          <Link
            className="font-medium text-lg line-clamp-2 hover:underline group-hover:text-primary transition-colors"
            href={`/courses/${data.slug}`}
          >
            {data.title}
          </Link>
        </div>
        <div className="h-10 mt-2">
          <p className="text-sm text-muted-foreground leading-5 line-clamp-2 wrap-break-word">
            {data.smallDescription || "\u00A0"}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-x-5">
          <div className="flex items-center gap-x-2">
            <TimerIcon className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-muted-foreground">{data.duration}h</p>
          </div>
          <div className="flex items-center gap-x-2">
            <School className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-muted-foreground">{data.category}</p>
          </div>
          <div className="flex items-center gap-x-2">
            <DollarSign className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm font-semibold text-green-600">
              {data.price === 0
                ? "FREE"
                : new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(data.price)}
            </p>
          </div>
        </div>

        <Link
          href={`/courses/${data.slug}`}
          className={buttonVariants({ className: "w-full mt-4" })}
        >
          Learn More
        </Link>
      </CardContent>
    </Card>
  );
}

export function PublicCourseCardSkeleton() {
  return (
    <Card className="flex flex-col h-full bg-card overflow-hidden">
      <Skeleton className="w-full aspect-video rounded-t-xl" />

      <CardContent className="p-4 space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-full rounded" />
          <Skeleton className="h-4 w-3/4 rounded" />
        </div>

        <div className="mt-4 flex items-center gap-x-5">
          <Skeleton className="h-5 w-12 rounded" />
          <Skeleton className="h-5 w-24 rounded" />
          <Skeleton className="h-5 w-16 rounded" />
        </div>

        <Skeleton className="w-full h-11 rounded-md" />
      </CardContent>
    </Card>
  );
}
