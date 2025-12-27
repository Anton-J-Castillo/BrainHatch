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

interface iAppProps {
  data: PublicCourseType;
}

export function PublicCourseCard({ data }: iAppProps) {
  const thumbnailUrl = useConstructUrl(data.fileKey);
  return (
    <Card className="flex flex-col h-full bg-card hover:shadow-lg transition-all duration-300 border-border/50 group overflow-hidden">
      <div className="relative w-full overflow-hidden p-3 pb-0">
        <div className="relative aspect-video rounded-lg overflow-hidden border border-border/10">
          <Image
            width={600}
            height={400}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={thumbnailUrl}
            alt={data.title}
          />
          {/* Author Badge (Top Left) - Only for Community */}
          {data.type === "USER_MADE" && data.user && (
            <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-full text-[10px] font-medium border border-white/10 z-10">
              <div className="relative size-4 rounded-full overflow-hidden border border-white/20">
                <img
                  src={data.user.image ?? "/default-avatar.png"}
                  alt={data.user.name ?? "Author"}
                  className="size-full object-cover"
                />
              </div>
              <span className="max-w-[80px] truncate">{data.user.name}</span>
            </div>
          )}
          {/* Status Badges (Top Right) */}
          <div className="absolute top-2 right-2 flex gap-1.5 z-10">
            <Badge
              className={cn(
                "text-[10px] px-2 py-0 border-none shadow-sm",
                data.level === "Beginner" && "bg-green-600 hover:bg-green-700",
                data.level === "Intermediate" &&
                  "bg-orange-600 hover:bg-orange-700",
                data.level === "Advanced" && "bg-red-600 hover:bg-red-700"
              )}
            >
              {data.level}
            </Badge>
            <Badge
              className={cn(
                "text-[10px] px-2 py-0 border-none shadow-sm",
                data.type === "USER_MADE"
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-purple-600 hover:bg-purple-700"
              )}
            >
              {data.type === "USER_MADE" ? "Community" : "Official"}
            </Badge>
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-2 mb-2">
          <Link
            className="font-medium text-lg line-clamp-2 hover:underline group-hover:text-primary transition-colors"
            href={`/courses/${data.slug}`}
          >
            {data.title}
          </Link>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground leading-tight mt-2">
          {data.smallDescription}
        </p>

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
          className={cn(buttonVariants({ size: "lg" }), "w-full mt-4")}
        >
          Learn More
        </Link>
      </CardContent>
    </Card>
  );
}

export function PublicCourseCardSkeleton() {
  return (
    <Card className="group relative py-0 gap-0">
      <div className="absolute top-2 right-2 z-10 flex items-center">
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="w-full relative h-fit">
        <Skeleton className="w-full rounded-t-xl aspect-video" />
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
        </div>

        <div className="mt-4 flex items-center gap-x-5">
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-8" />
          </div>
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-8" />
          </div>
        </div>

        <Skeleton className="mt-4 w-full h-10 rounded-md" />
      </CardContent>
    </Card>
  );
}
