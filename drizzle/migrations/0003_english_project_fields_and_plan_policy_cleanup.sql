DROP POLICY IF EXISTS "public read unit plans" ON storage.objects;
DROP POLICY IF EXISTS "admins insert unit plans" ON storage.objects;
DROP POLICY IF EXISTS "admins update unit plans" ON storage.objects;
DROP POLICY IF EXISTS "admins delete unit plans" ON storage.objects;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS type_en text,
  ADD COLUMN IF NOT EXISTS tagline_en text,
  ADD COLUMN IF NOT EXISTS district_en text;