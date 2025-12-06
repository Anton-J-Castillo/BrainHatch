"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addReview, updateReview, deleteReview } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/ui/star-rating";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

interface ReviewFormProps {
  courseId: string;
  userId: string;
  existingReview?: {
    id: string;
    rating: number;
    comment: string;
  } | null;
  onCancel?: () => void;
}

export function ReviewForm({
  courseId,
  userId,
  existingReview,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }

    setIsSubmitting(true);
    try {
      let result;
      if (existingReview) {
        result = await updateReview({
          reviewId: existingReview.id,
          userId,
          courseId,
          rating,
          comment,
        });
      } else {
        result = await addReview({
          userId,
          courseId,
          rating,
          comment,
        });
      }

      if (result.success) {
        toast.success(existingReview ? "Review updated" : "Review submitted");
        router.refresh();
        if (onCancel) onCancel();
      } else {
        toast.error(result.error || "Something went wrong");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!existingReview) return;
    if (!confirm("Are you sure you want to delete your review?")) return;

    setIsSubmitting(true);
    try {
      const result = await deleteReview(existingReview.id, userId);
      if (result.success) {
        toast.success("Review deleted");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-card border rounded-lg p-6 space-y-4">
      <h3 className="text-lg font-semibold">
        {existingReview ? "Edit Your Review" : "Leave a Review"}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Rating</label>
          <StarRating rating={rating} onRatingChange={setRating} size="lg" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Review</label>
          <Textarea
            placeholder="Share your thoughts about this course..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            required
            className="resize-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {existingReview ? "Update Review" : "Submit Review"}
          </Button>
          {existingReview && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
