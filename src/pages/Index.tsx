import { Link } from "react-router-dom";
import { MessageSquare, Shield, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Index() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center max-w-3xl mx-auto space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium animate-fade-in">
            <Sparkles className="w-4 h-4" />
            Fynd AI Assessment Project
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight animate-slide-up">
            AI Feedback{" "}
            <span className="gradient-text">System</span>
          </h1>

          {/* Description */}
          <p className="text-xl text-muted-foreground max-w-xl mx-auto animate-fade-in" style={{ animationDelay: "0.1s" }}>
            A production-ready two-dashboard application with AI-powered review analysis, 
            real-time updates, and structured data management.
          </p>

          {/* Dashboard Links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <Link to="/user">
              <Button size="lg" className="h-14 px-8 text-base group">
                <MessageSquare className="w-5 h-5 mr-2" />
                User Dashboard
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/admin">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base group">
                <Shield className="w-5 h-5 mr-2" />
                Admin Dashboard
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="border-t border-border/50 bg-card/30">
        <div className="container max-w-5xl mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-primary/10 w-fit">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">User Reviews</h3>
              <p className="text-muted-foreground text-sm">
                Star ratings with optional text reviews. AI generates personalized responses instantly.
              </p>
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-primary/10 w-fit">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">AI Analysis</h3>
              <p className="text-muted-foreground text-sm">
                Automatic summarization and recommended actions using structured LLM output.
              </p>
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-primary/10 w-fit">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Admin Monitoring</h3>
              <p className="text-muted-foreground text-sm">
                Real-time dashboard with live updates, statistics, and complete review management.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
