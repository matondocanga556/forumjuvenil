CREATE TABLE public.site_content (
  id text PRIMARY KEY CHECK (id = 'main'),
  content jsonb NOT NULL,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_content FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;

CREATE POLICY "Visitors can read published site content"
  ON public.site_content
  FOR SELECT
  TO anon, authenticated
  USING (is_published OR (SELECT public.is_media_admin()));

CREATE POLICY "Administrators can create site content"
  ON public.site_content
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_media_admin()));

CREATE POLICY "Administrators can update site content"
  ON public.site_content
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_media_admin()))
  WITH CHECK ((SELECT public.is_media_admin()));

CREATE POLICY "Administrators can delete site content"
  ON public.site_content
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_media_admin()));

CREATE OR REPLACE FUNCTION public.set_site_content_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER site_content_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW
  EXECUTE FUNCTION public.set_site_content_updated_at();

COMMENT ON TABLE public.site_content IS
  'Public editorial content for the Fórum Juvenil website; write access is restricted to verified media administrators.';
