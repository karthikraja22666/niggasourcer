import { CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIResponseProps {
  response: string;
  onNewReview: () => void;
}

export function AIResponse({ response, onNewReview }: AIResponseProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-center gap-3 text-success">
        <CheckCircle2 className="w-8 h-8" />
        <h3 className="text-xl font-semibold">Thank you!</h3>
      </div>

      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Sparkles className="w-5 h-5" />
          <span className="text-sm font-medium">AI Response</span>
        </div>
        <p className="text-foreground/90 leading-relaxed">{response}</p>
      </div>

      <button
        onClick={onNewReview}
        className={cn(
          "w-full py-3 px-4 rounded-lg text-sm font-medium",
          "bg-secondary/50 hover:bg-secondary/80 transition-colors",
          "text-foreground/80 hover:text-foreground"
        )}
      >
        Submit another review
      </button>
    </div>
  );
}
