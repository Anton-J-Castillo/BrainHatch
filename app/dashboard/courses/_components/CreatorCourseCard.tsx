import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConstructUrl } from "@/hooks/use-construct-url";
import {
  ArrowRight,
  DollarSign,
  School,
  SquareArrowUpRight,
  TimerIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Course } from "@/lib/generated/prisma";

interface CreatorCourseCardProps {
  data: Course;
}

export function CreatorCourseCard({ data }: CreatorCourseCardProps) {
  const thumbnailUrl = useConstructUrl(data.fileKey);
  return (
    <Card className="group relative py-0 gap-0">
      {thumbnailUrl.toLowerCase().endsWith(".html") ? (
        <iframe
          src={thumbnailUrl}
          className="w-full rounded-t-lg aspect-video h-full object-cover pointer-events-none border-none"
          title="Course Thumbnail"
          sandbox="allow-scripts allow-same-origin"
          tabIndex={-1}
        />
      ) : (
        <Image
          src={thumbnailUrl}
          alt="Thumbnail Url"
          width={600}
          height={400}
          className="w-full rounded-t-lg aspect-video h-full object-cover"
        />
      )}

      <CardContent className="p-4">
        <h3 className="font-medium text-lg line-clamp-2">{data.title}</h3>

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
            <p className="text-sm text-muted-foreground">{data.level}</p>
          </div>
          <div className="flex items-center gap-x-2">
            <SquareArrowUpRight className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-muted-foreground">{data.status}</p>
          </div>
          <div className="flex items-center gap-x-2">
            <DollarSign className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-green-500">
              {data.price === 0 ? "Free" : `$${data.price}.00`}
            </p>
          </div>
        </div>

        <div className="w-full mt-4">
          <Link
            href={`/dashboard/courses/${data.id}/edit`}
            className={buttonVariants({
              className: "w-full",
            })}
          >
            Edit Course <ArrowRight className="size-4 ml-2" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
