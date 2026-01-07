import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReviewPayload {
  rating: number;
  review_text: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { rating, review_text }: ReviewPayload = await req.json();

    if (!rating || rating < 1 || rating > 5) {
      return new Response(
        JSON.stringify({ error: "Rating must be between 1 and 5" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const reviewContent = review_text?.trim() || "No review text provided";
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Insert review
    const insertRes = await fetch(`${supabaseUrl}/rest/v1/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": supabaseKey,
        "Authorization": `Bearer ${supabaseKey}`,
        "Prefer": "return=representation",
      },
      body: JSON.stringify({ rating, review_text: reviewContent, status: "pending" }),
    });

    if (!insertRes.ok) throw new Error("Failed to save review");
    const [review] = await insertRes.json();

    // AI call
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "Analyze reviews: provide user_response, summary, and recommended_actions." },
          { role: "user", content: `${rating}-star review: "${reviewContent}"` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "analyze_review",
            parameters: {
              type: "object",
              properties: {
                user_response: { type: "string" },
                summary: { type: "string" },
                recommended_actions: { type: "string" },
              },
              required: ["user_response", "summary", "recommended_actions"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "analyze_review" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error("AI error");
    }

    const aiData = await aiResponse.json();
    let result = { user_response: "Thank you for your feedback!", summary: "Review received", recommended_actions: "Review feedback" };
    try {
      const args = aiData.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      if (args) result = JSON.parse(args);
    } catch {}

    // Update review
    await fetch(`${supabaseUrl}/rest/v1/reviews?id=eq.${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "apikey": supabaseKey, "Authorization": `Bearer ${supabaseKey}` },
      body: JSON.stringify({ ai_response: result.user_response, ai_summary: result.summary, ai_actions: result.recommended_actions, status: "processed" }),
    });

    return new Response(JSON.stringify({ success: true, review_id: review.id, ai_response: result.user_response }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "An error occurred" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
