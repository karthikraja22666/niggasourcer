import { useEffect, useState } from "react";
import { ReviewTable } from "@/components/ReviewTable";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Shield, RefreshCw, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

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

export default function AdminDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      toast({
        title: "Failed to load reviews",
        description: "Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();

    // Set up realtime subscription
    const channel = supabase
      .channel("reviews-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reviews",
        },
        (payload) => {
          console.log("Realtime update:", payload);
          
          if (payload.eventType === "INSERT") {
            setReviews((prev) => [payload.new as Review, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setReviews((prev) =>
              prev.map((r) => (r.id === payload.new.id ? (payload.new as Review) : r))
            );
          } else if (payload.eventType === "DELETE") {
            setReviews((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Stats calculation
  const stats = {
    total: reviews.length,
    avgRating: reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
      : "0.0",
    processed: reviews.filter((r) => r.status === "processed").length,
    pending: reviews.filter((r) => r.status === "pending").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-semibold">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Real-time feedback monitoring
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchReviews}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-4 space-y-1">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Reviews</p>
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-2xl font-bold text-star-filled">{stats.avgRating}</p>
            <p className="text-sm text-muted-foreground">Avg Rating</p>
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-2xl font-bold text-success">{stats.processed}</p>
            <p className="text-sm text-muted-foreground">Processed</p>
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
            <p className="text-sm text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Section Header */}
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">All Submissions</h2>
          <span className="text-sm text-muted-foreground ml-2">
            Live updates enabled
          </span>
          <span className="relative flex h-2 w-2 ml-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
        </div>

        {/* Reviews Table */}
        <ReviewTable reviews={reviews} isLoading={isLoading} />
      </div>
    </div>
  );
}
