-- Drop the overly permissive UPDATE policy
DROP POLICY IF EXISTS "Anyone can update reviews" ON public.reviews;

-- Create a more restrictive UPDATE policy that only allows updating AI-related fields
-- In practice, the edge function uses service role which bypasses RLS, but this documents intent
CREATE POLICY "Allow AI processing updates"
ON public.reviews
FOR UPDATE
USING (status = 'pending')
WITH CHECK (status IN ('processed', 'error'));

-- Tighten INSERT to ensure reviews start with correct defaults
DROP POLICY IF EXISTS "Anyone can create reviews" ON public.reviews;

CREATE POLICY "Public review submission"
ON public.reviews
FOR INSERT
WITH CHECK (
  rating >= 1 AND rating <= 5 
  AND status = 'pending'
  AND ai_response IS NULL
  AND ai_summary IS NULL
  AND ai_actions IS NULL
);