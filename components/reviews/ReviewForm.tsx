"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addSiteReview } from "@/app/actions/site-reviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StarRating } from "./StarRating";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [occupation, setOccupation] = useState("");
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error("Please select a star rating!");
      return;
    }

    if (comment.length < 10) {
      toast.error("Description must be at least 10 characters.");
      return;
    }

    setIsPending(true);
    try {
      const result = await addSiteReview({ rating, comment, occupation });
      if (result.success) {
        toast.success("Thank you for your review!");
        router.push("/");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to submit review.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto shadow-2xl border-primary/10">
      <CardHeader>
        <CardTitle className="text-2xl font-black italic">
          LEAVE A REVIEW
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <Label className="text-lg font-bold">How would you rate us?</Label>
            <StarRating rating={rating} onRatingChange={setRating} />
          </div>

          <div className="space-y-3">
            <Label htmlFor="occupation" className="text-lg font-bold">
              Your Occupation (Optional)
            </Label>
            <Input
              id="occupation"
              placeholder="e.g. Student, Developer, Teacher"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="rounded-xl h-12 bg-muted/30"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="comment" className="text-lg font-bold">
              Tell us more
            </Label>
            <Textarea
              id="comment"
              placeholder="What do you think of BrainHatch?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[150px] rounded-xl bg-muted/30 resize-none p-4"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-14 rounded-xl text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
