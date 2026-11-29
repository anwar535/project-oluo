ALTER TABLE public.units ADD COLUMN rooms jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN rooms_locked boolean NOT NULL DEFAULT false, ADD COLUMN plan_override text, ADD COLUMN plan_locked boolean NOT NULL DEFAULT false, ADD COLUMN manual_fields text[] NOT NULL DEFAULT '{}';
CREATE FUNCTION public.validate_unit_rooms() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE item jsonb;
BEGIN
 IF jsonb_typeof(NEW.rooms) <> 'array' THEN RAISE EXCEPTION 'rooms must be an array'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(NEW.rooms) LOOP
  IF jsonb_typeof(item->'name') IS DISTINCT FROM 'string' OR length(trim(item->>'name')) = 0 OR jsonb_typeof(item->'count') IS DISTINCT FROM 'number' OR (item->>'count') !~ '^[1-9][0-9]*$' THEN RAISE EXCEPTION 'rooms require a name and positive integer count'; END IF;
 END LOOP;
 IF NOT NEW.manual_fields <@ ARRAY['status','price']::text[] THEN RAISE EXCEPTION 'invalid manual field'; END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.validate_unit_rooms() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_unit_rooms BEFORE INSERT OR UPDATE ON public.units FOR EACH ROW EXECUTE FUNCTION public.validate_unit_rooms();
CREATE POLICY "public read unit plans" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'unit-plans');
CREATE POLICY "admins insert unit plans" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'unit-plans' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update unit plans" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'unit-plans' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'unit-plans' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete unit plans" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'unit-plans' AND public.has_role(auth.uid(), 'admin'));