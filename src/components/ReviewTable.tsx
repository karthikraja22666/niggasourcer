import { StarRating } from "./StarRating";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface Review {
  id: string;
  rating: number;
  review_text: string;
  ai_response: string | null;
  ai_summary: string | null;
  ai_actions: string | null;
  status: string;
  created_at: string;
}

interface ReviewTableProps {
  reviews: Review[];
  isLoading: boolean;
}

export function ReviewTable({ reviews, isLoading }: ReviewTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card p-6 animate-pulse">
            <div className="flex items-start gap-6">
              <div className="h-6 w-32 bg-muted rounded" />
              <div className="flex-1 space-y-3">
                <div className="h-4 w-3/4 bg-muted rounded" />
                <div className="h-4 w-1/2 bg-muted rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <p className="text-muted-foreground">No reviews yet</p>
        <p className="text-sm text-muted-foreground/60 mt-1">
          Submitted reviews will appear here in real-time
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div
          key={review.id}
          className={cn(
            "glass-card p-6 space-y-4 animate-fade-in",
            review.status === "pending" && "border-warning/30",
            review.status === "error" && "border-destructive/30"
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <StarRating rating={review.rating} readonly size="sm" />
              <Badge
                variant="outline"
                className={cn(
                  "capitalize",
                  review.status === "pending" && "status-pending",
                  review.status === "processed" && "status-processed",
                  review.status === "error" && "status-error"
                )}
              >
                {review.status}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
            </span>
          </div>

          {/* Review Text */}
          <div className="space-y-1">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              User Review
            </h4>
            <p className="text-foreground/90">
              {review.review_text || <span className="italic text-muted-foreground">No text provided</span>}
            </p>
          </div>

          {/* AI Content */}
          {review.status === "processed" && (
            <div className="grid gap-4 md:grid-cols-2 pt-4 border-t border-border/50">
              {/* Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-primary uppercase tracking-wide">
                  AI Summary
                </h4>
                <p className="text-sm text-foreground/80">{review.ai_summary}</p>
              </div>

              {/* Recommended Actions */}
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-primary uppercase tracking-wide">
                  Recommended Actions
                </h4>
                <p className="text-sm text-foreground/80 whitespace-pre-line">
                  {review.ai_actions}
                </p>
              </div>
            </div>
          )}

          {review.status === "pending" && (
            <div className="flex items-center gap-2 text-warning text-sm">
              <div className="w-2 h-2 rounded-full bg-warning animate-pulse" />
              Processing with AI...
            </div>
          )}

          {review.status === "error" && (
            <p className="text-sm text-destructive">
              Failed to process review. Please check logs.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
