import { useState } from "react";
import { ReviewForm } from "@/components/ReviewForm";
import { AIResponse } from "@/components/AIResponse";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Sparkles } from "lucide-react";

export default function UserDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (rating: number, reviewText: string) => {
    setIsLoading(true);
    setAiResponse(null);

    try {
      const { data, error } = await supabase.functions.invoke("process-review", {
        body: { rating, review_text: reviewText },
      });

      if (error) {
        throw new Error(error.message || "Failed to submit review");
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      setAiResponse(data.ai_response);
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback.",
      });
    } catch (err) {
      console.error("Submit error:", err);
      toast({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewReview = () => {
    setAiResponse(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="container max-w-2xl mx-auto px-4 py-16 md:py-24 relative">
          <div className="text-center space-y-4 mb-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              AI-Powered Feedback
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Share Your <span className="gradient-text">Experience</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Your feedback helps us improve. Our AI will respond instantly with personalized acknowledgment.
            </p>
          </div>

          {/* Form Card */}
          <div className="glass-card p-8 animate-slide-up">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold">Submit Feedback</h2>
                <p className="text-sm text-muted-foreground">
                  Rate and review your experience
                </p>
              </div>
            </div>

            {aiResponse ? (
              <AIResponse response={aiResponse} onNewReview={handleNewReview} />
            ) : (
              <ReviewForm onSubmit={handleSubmit} isLoading={isLoading} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
