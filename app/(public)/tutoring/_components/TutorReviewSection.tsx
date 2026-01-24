"use client";

import { useState, useEffect } from "react";
import { Star, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  submitTutorReview,
  getTutorReviews,
  isCertifiedClient,
} from "@/app/actions/tutoring";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  student: {
    id: string;
    name: string | null;
    image: string | null;
  };
  isCertified?: boolean;
}

interface TutorReviewSectionProps {
  tutorId: string;
  currentUserId?: string;
}

export function TutorReviewSection({
  tutorId,
  currentUserId,
}: TutorReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadReviews() {
      const data = await getTutorReviews(tutorId);
      // Check certification for each reviewer
      const reviewsWithCert = await Promise.all(
        data.map(async (rev) => ({
          ...rev,
          isCertified: await isCertifiedClient(tutorId, rev.student.id),
        })),
      );
      setReviews(reviewsWithCert);
      setIsLoading(false);
    }
    loadReviews();
  }, [tutorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) {
      toast.error("You must be logged in to leave a review");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitTutorReview({
        tutorId,
        studentId: currentUserId,
        rating,
        comment,
      });

      if (res.success) {
        toast.success("Review submitted!");
        setComment("");
        // Reload reviews
        const data = await getTutorReviews(tutorId);
        const reviewsWithCert = await Promise.all(
          data.map(async (rev) => ({
            ...rev,
            isCertified: await isCertifiedClient(tutorId, rev.student.id),
          })),
        );
        setReviews(reviewsWithCert);
      } else {
        toast.error(res.error || "Failed to submit review");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, rev) => acc + rev.rating, 0) / reviews.length
        ).toFixed(1)
      : 0;

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* Write a review (Top) */}
      {currentUserId && (
        <Card className="rounded-3xl border-2 border-primary/10 bg-primary/5 backdrop-blur-xl shadow-2xl shadow-primary/5">
          <CardHeader>
            <CardTitle className="text-xl uppercase font-black tracking-tight">
              Write a Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="space-y-3 min-w-[200px]">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Rating
                  </label>
                  <div className="flex gap-2 justify-between bg-background/50 p-3 rounded-2xl border border-primary/5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="focus:outline-none transition-transform hover:scale-125 active:scale-95"
                      >
                        <Star
                          className={cn(
                            "size-6 transition-colors",
                            s <= rating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/30",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 flex-1 w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Your Feedback
                  </label>
                  <Textarea
                    placeholder="Share your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    className="min-h-[100px] rounded-2xl bg-background/50 border-primary/5 focus:border-primary/20 focus:ring-primary/10 resize-none text-sm p-4"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-2xl font-black uppercase tracking-widest bg-linear-to-r from-primary to-blue-600 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Review list (Bottom) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Reviews
            <span className="text-muted-foreground text-lg font-normal">
              ({reviews.length})
            </span>
          </h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 bg-primary/5 px-3 py-1 rounded-full border border-primary/10 text-primary font-bold">
              <Star className="size-4 fill-primary" />
              {averageRating}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-2xl" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-3xl bg-muted/5">
            <Star className="size-12 mx-auto mb-4 text-muted-foreground opacity-20" />
            <p className="text-muted-foreground font-medium">
              No reviews yet. Be the first!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review) => (
              <Card
                key={review.id}
                className="rounded-2xl border-primary/5 bg-card/50 backdrop-blur-md overflow-hidden hover:border-primary/20 transition-all"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10 border border-primary/10">
                        <AvatarImage src={review.student.image || ""} />
                        <AvatarFallback>
                          {review.student.name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-bold flex items-center gap-2">
                          <span className="truncate max-w-[120px]">
                            {review.student.name}
                          </span>
                          {review.isCertified && (
                            <Badge
                              variant="default"
                              className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[8px] uppercase font-black px-1 py-0 leading-none h-3.5"
                            >
                              <CheckCircle2 className="size-2 mr-1" />
                              Cert.
                            </Badge>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={cn(
                            "size-3",
                            s <= review.rating
                              ? "fill-primary text-primary"
                              : "text-muted opacity-30",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed translate-y-[-2px] line-clamp-3">
                    {review.comment}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
