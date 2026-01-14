import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Leave a Review | BrainHatch",
  description: "Share your experience with BrainHatch and help us improve!",
};

export default function NewReviewPage() {
  return (
    <div className="container mx-auto max-w-4xl py-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center space-y-4 mb-12">
        <Badge
          variant="outline"
          className="px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-primary border-primary/20 bg-primary/5"
        >
          Feedback
        </Badge>
        <h1 className="text-4xl md:text-6xl font-black italic tracking-tight">
          YOUR VOICE <span className="text-primary">MATTERS</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto font-medium">
          We&apos;re on a mission to provide free education for all. Your
          feedback helps us build a better platform.
        </p>
      </div>

      <ReviewForm />
    </div>
  );
}
