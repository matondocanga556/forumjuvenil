CREATE TABLE public.media_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.media_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.media_admins FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_admins TO authenticated;

CREATE OR REPLACE FUNCTION public.is_media_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.media_admins AS admin
    JOIN auth.users AS auth_user ON auth_user.id = admin.user_id
    WHERE admin.user_id = (SELECT auth.uid())
      AND auth_user.email_confirmed_at IS NOT NULL
  );
$$;

REVOKE ALL ON FUNCTION public.is_media_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_media_admin() TO anon, authenticated;

CREATE POLICY "Media admins can manage the admin list"
  ON public.media_admins
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_media_admin()))
  WITH CHECK ((SELECT public.is_media_admin()));

CREATE TABLE public.forum_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '',
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  source_type text NOT NULL CHECK (source_type IN ('upload', 'youtube')),
  object_path text,
  youtube_url text,
  category text NOT NULL DEFAULT 'outro'
    CHECK (category IN ('painel', 'workshop', 'hackathon', 'feira', 'bastidores', 'outro')),
  event_date date,
  alt_text text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_featured boolean NOT NULL DEFAULT false,
  publication_authorized boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  CONSTRAINT forum_media_source_matches_type CHECK (
    (source_type = 'upload' AND object_path IS NOT NULL AND youtube_url IS NULL)
    OR (source_type = 'youtube' AND media_type = 'video' AND object_path IS NULL AND youtube_url IS NOT NULL)
  ),
  CONSTRAINT forum_media_photo_requires_alt_text CHECK (
    media_type <> 'photo' OR length(trim(alt_text)) > 0
  ),
  CONSTRAINT forum_media_publication_requires_authorization CHECK (
    status <> 'published' OR publication_authorized = true
  )
);

CREATE INDEX forum_media_public_order_idx
  ON public.forum_media (status, is_featured DESC, sort_order, published_at DESC);
CREATE INDEX forum_media_category_date_idx
  ON public.forum_media (category, event_date DESC);

ALTER TABLE public.forum_media ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.forum_media FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id,
  title,
  description,
  media_type,
  source_type,
  object_path,
  youtube_url,
  category,
  event_date,
  alt_text,
  status,
  is_featured,
  publication_authorized,
  sort_order,
  created_at,
  updated_at,
  published_at
) ON public.forum_media TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.forum_media TO authenticated;

CREATE POLICY "Published media and administrators can read media"
  ON public.forum_media
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR (SELECT public.is_media_admin()));

CREATE POLICY "Administrators can insert media"
  ON public.forum_media
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_media_admin())
    AND created_by = (SELECT auth.uid())
  );

CREATE POLICY "Administrators can update media"
  ON public.forum_media
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_media_admin()))
  WITH CHECK ((SELECT public.is_media_admin()));

CREATE POLICY "Administrators can delete media"
  ON public.forum_media
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_media_admin()));

CREATE OR REPLACE FUNCTION public.set_forum_media_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'INSERT' AND NEW.status = 'published' THEN
    NEW.published_at := COALESCE(NEW.published_at, now());
  ELSIF TG_OP = 'INSERT' THEN
    NEW.published_at := NULL;
  ELSIF NEW.status = 'published' AND OLD.status <> 'published' THEN
    NEW.published_at := now();
  ELSIF NEW.status = 'published' THEN
    NEW.published_at := COALESCE(NEW.published_at, OLD.published_at, now());
  ELSIF NEW.status <> 'published' THEN
    NEW.published_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER forum_media_updated_at
  BEFORE INSERT OR UPDATE ON public.forum_media
  FOR EACH ROW
  EXECUTE FUNCTION public.set_forum_media_updated_at();

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'forum-media',
  'forum-media',
  false,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']::text[]
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 52428800,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Administrators and published media can read objects"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'forum-media'
    AND (
      (SELECT public.is_media_admin())
      OR EXISTS (
        SELECT 1
        FROM public.forum_media AS media
        WHERE media.object_path = storage.objects.name
          AND media.status = 'published'
      )
    )
  );

CREATE POLICY "Administrators can upload media objects"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'forum-media'
    AND (SELECT public.is_media_admin())
    AND name ~ '^uploads/[0-9a-f-]+\.(jpg|jpeg|png|webp|mp4|webm)$'
  );

CREATE POLICY "Administrators can update media objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'forum-media' AND (SELECT public.is_media_admin()))
  WITH CHECK (bucket_id = 'forum-media' AND (SELECT public.is_media_admin()));

CREATE POLICY "Administrators can delete media objects"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'forum-media' AND (SELECT public.is_media_admin()));

COMMENT ON TABLE public.forum_media IS
  'Fórum Juvenil public media metadata; only published rows are visible to visitors.';
COMMENT ON TABLE public.media_admins IS
  'Auth user UUIDs allowed to manage media. Bootstrap the first user manually after invitation.';
