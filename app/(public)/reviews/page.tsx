import {
  getAllSiteReviews,
  getSiteReviewStats,
} from "@/app/actions/site-reviews";
import { ReviewStats } from "@/components/reviews/ReviewStats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Reviews | BrainHatch",
  description: "See what thousands of students are saying about BrainHatch.",
};

export default async function ReviewsPage() {
  const reviews = await getAllSiteReviews();
  const stats = await getSiteReviewStats();

  return (
    <div className="container mx-auto py-20 space-y-16 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-end justify-between gap-6 overflow-hidden">
        <div className="space-y-4">
          <Badge
            variant="outline"
            className="px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-primary border-primary/20 bg-primary/5"
          >
            Testimonials
          </Badge>
          <h1 className="text-4xl md:text-7xl font-black italic tracking-tighter leading-none">
            COMMUNITY <br />
            <span className="text-primary text-3xl md:text-5xl not-italic tracking-normal opacity-80 decoration-primary/30 underline decoration-8 underline-offset-8">
              REVIEWS
            </span>
          </h1>
        </div>
        <Link
          href="/reviews/new"
          className={buttonVariants({
            size: "lg",
            className:
              "h-14 rounded-2xl px-8 font-black italic shadow-2xl shadow-primary/20 transition-all hover:scale-105",
          })}
        >
          LEAVE A REVIEW
        </Link>
      </div>

      <ReviewStats stats={stats} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {reviews.map((review) => (
          <Card
            key={review.id}
            className="group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border-primary/5 bg-background shadow-xl rounded-3xl overflow-hidden"
          >
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-black text-primary border border-primary/10 shadow-inner group-hover:scale-110 transition-transform">
                  {review.user.name.charAt(0)}
                </div>
                <div>
                  <CardTitle className="text-xl font-bold tracking-tight">
                    {review.user.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground font-bold uppercase tracking-wider opacity-70">
                    {review.occupation || "Student"}
                  </p>
                </div>
              </div>
              <div className="flex gap-1 bg-muted/30 w-fit px-3 py-1.5 rounded-full border border-primary/5 shadow-inner">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "size-4 transition-all group-hover:scale-110",
                      i < review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed font-medium italic italic-none">
                &quot;{review.comment}&quot;
              </p>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 text-right">
                {formatDistanceToNow(new Date(review.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {reviews.length === 0 && (
        <div className="text-center py-20 space-y-6 bg-muted/20 rounded-[4rem] border-2 border-dashed border-primary/10">
          <div className="size-24 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4 border border-primary/10">
            <Star className="size-12 text-primary/20" />
          </div>
          <h2 className="text-3xl font-black italic tracking-tight opacity-50 uppercase">
            No reviews yet
          </h2>
          <p className="text-muted-foreground font-medium max-w-sm mx-auto">
            Be the first to share your experience with the world!
          </p>
          <Link
            href="/reviews/new"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "rounded-2xl border-primary/20 text-primary hover:bg-primary/5 font-bold",
            })}
          >
            Leave the first review
          </Link>
        </div>
      )}
    </div>
  );
}

function cn(...inputs: (string | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(" ");
}
