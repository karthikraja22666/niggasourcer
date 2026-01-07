import { useState } from "react";
import { StarRating } from "./StarRating";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  onSubmit: (rating: number, reviewText: string) => Promise<void>;
  isLoading: boolean;
}

export function ReviewForm({ onSubmit, isLoading }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; reviewText?: string }>({});

  const validate = () => {
    const newErrors: { rating?: string; reviewText?: string } = {};
    
    if (rating === 0) {
      newErrors.rating = "Please select a star rating";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    await onSubmit(rating, reviewText);
    setRating(0);
    setReviewText("");
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">
          How would you rate your experience?
        </label>
        <div className="flex items-center gap-4">
          <StarRating rating={rating} onRatingChange={setRating} />
          {rating > 0 && (
            <span className="text-sm text-muted-foreground animate-fade-in">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </span>
          )}
        </div>
        {errors.rating && (
          <p className="text-sm text-destructive animate-fade-in">{errors.rating}</p>
        )}
      </div>

      <div className="space-y-3">
        <label htmlFor="review" className="block text-sm font-medium text-foreground">
          Share your thoughts (optional)
        </label>
        <Textarea
          id="review"
          placeholder="Tell us about your experience..."
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className={cn(
            "min-h-[120px] bg-secondary/50 border-border/50 resize-none",
            "focus:ring-2 focus:ring-primary/20 focus:border-primary",
            "placeholder:text-muted-foreground/60"
          )}
          maxLength={2000}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{reviewText.length}/2000 characters</span>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isLoading || rating === 0}
        className="w-full h-12 text-base font-medium"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Send className="w-5 h-5 mr-2" />
            Submit Review
          </>
        )}
      </Button>
    </form>
  );
}
