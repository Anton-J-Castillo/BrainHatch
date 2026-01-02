"use client";

import { useState } from "react";
import { ReviewForm } from "./ReviewForm";
import { StarRating } from "@/components/ui/star-rating";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import Link from "next/link";

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  userId: string;
  user: {
    id: string;
    name: string;
    image: string | null;
    equippedBorderUrl?: string | null;
  };
}

interface CourseReviewsProps {
  courseId: string;
  currentUser: { id: string } | null;
  reviews: Review[];
  isEnrolled: boolean;
}

export function CourseReviews({
  courseId,
  currentUser,
  reviews,
  isEnrolled,
}: CourseReviewsProps) {
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const existingReview = currentUser
    ? reviews.find((r) => r.userId === currentUser.id)
    : null;

  // Filter logic: If a star is clicked (e.g. 3), show only 3-star reviews.
  const filteredReviews = filterRating
    ? reviews.filter((r) => r.rating === filterRating)
    : reviews;

  // Calculate stats
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
      : 0;

  // Star counts for progress bars (optional, but good for UX)
  const counts = Array.from({ length: 5 }, (_, i) => {
    const star = 5 - i;
    return {
      star,
      count: reviews.filter((r) => r.rating === star).length,
    };
  });

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex flex-col items-center justify-center p-6 bg-muted/30 rounded-lg min-w-[200px]">
          <span className="text-4xl font-bold mb-2">
            {averageRating.toFixed(1)}
          </span>
          <StarRating rating={Math.round(averageRating)} readOnly size="lg" />
          <span className="text-sm text-muted-foreground mt-2">
            {totalReviews} reviews
          </span>
        </div>

        <div className="flex-1 w-full space-y-2">
          {counts.map((item) => (
            <div
              key={item.star}
              className="flex items-center gap-3 text-sm cursor-pointer group"
              onClick={() =>
                setFilterRating(filterRating === item.star ? null : item.star)
              }
            >
              <span className="w-3 font-medium">{item.star}</span>
              <Star
                className={cn(
                  "w-4 h-4",
                  filterRating === item.star || !filterRating
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-muted fill-muted"
                )}
              />
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400"
                  style={{
                    width: `${
                      totalReviews > 0 ? (item.count / totalReviews) * 100 : 0
                    }%`,
                  }}
                />
              </div>
              <span className="w-8 text-right text-muted-foreground">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Form Section */}
      {currentUser && isEnrolled ? (
        !existingReview || isEditing ? (
          <ReviewForm
            courseId={courseId}
            userId={currentUser.id}
            existingReview={existingReview}
            onCancel={existingReview ? () => setIsEditing(false) : undefined}
          />
        ) : (
          <div className="bg-muted/30 p-4 rounded-lg flex items-center justify-between">
            <div>
              <p className="font-medium">You reviewed this course</p>
              <div className="flex items-center gap-2 mt-1">
                <StarRating rating={existingReview.rating} readOnly size="sm" />
                <span className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(existingReview.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            </div>
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Edit Review
            </Button>
          </div>
        )
      ) : null}

      {/* Reviews List */}
      <div className="space-y-6">
        {filterRating && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            Showing {filteredReviews.length} reviews with {filterRating} stars
            <Button
              variant="link"
              className="h-auto p-0"
              onClick={() => setFilterRating(null)}
            >
              Clear filter
            </Button>
          </div>
        )}

        {filteredReviews.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No reviews yet.
          </p>
        ) : (
          filteredReviews.map((review) => (
            <div key={review.id} className="border-b pb-6 last:border-0">
              <div className="flex items-start gap-4">
                <Link href={`/dashboard/user/${review.user.id}`}>
                  <UserAvatarWithBorder
                    src={review.user.image || ""}
                    alt={review.user.name || "User"}
                    borderUrl={review.user.equippedBorderUrl}
                    className="size-10" // Matching default Avatar size here or keep custom if needed
                    fallback={review.user.name.charAt(0)}
                  />
                </Link>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/dashboard/user/${review.user.id}`}
                      className="hover:underline"
                    >
                      <p className="font-semibold">{review.user.name}</p>
                    </Link>
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(review.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  <StarRating rating={review.rating} readOnly size="sm" />
                  <p className="text-muted-foreground mt-2 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
