-- Restrict anon access to public.directory_listings.
-- Prevents the public anon key from reading non-approved listings or internal/contact columns
-- (editor_notes, contact_email, contact_phone, contact_name).
-- Note: all Next.js server routes use the service_role key (getSupabaseServerClient), which bypasses RLS.

BEGIN;

ALTER TABLE public.directory_listings ENABLE ROW LEVEL SECURITY;

-- Ensure anon can only read approved listings
DROP POLICY IF EXISTS "Approved listings are publicly readable" ON public.directory_listings;
DROP POLICY IF EXISTS "Anyone can read approved listings" ON public.directory_listings;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.directory_listings;
DROP POLICY IF EXISTS "Public can read approved listings" ON public.directory_listings;
CREATE POLICY "Public can read approved listings"
  ON public.directory_listings
  FOR SELECT
  TO anon
  USING (status = 'approved');

-- Replace table-level SELECT for anon with column-level SELECT excluding editor_notes and contact PII
REVOKE SELECT ON public.directory_listings FROM anon;
GRANT SELECT (
  id, listing_name, category, region, country, location, description,
  website, price_info, featured, image_url, status, created_at, updated_at,
  verdict, signature_experience, conservation_summary, community_summary,
  wellness_offerings, activities, founder_name, founder_note, founder_image_url,
  traveller_quotes, external_ratings, gallery_urls, max_guests, best_time_to_visit,
  price_tier, latitude, longitude, field_notes_slugs, featured_rank, image_attribution
) ON public.directory_listings TO anon;

-- All site and script writes use the service role, which bypasses RLS.
DROP POLICY IF EXISTS "anyone can submit a pending listing" ON public.directory_listings;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.directory_listings FROM anon;

ALTER FUNCTION public.update_updated_at_column() SET search_path = public, pg_temp;

COMMIT;
