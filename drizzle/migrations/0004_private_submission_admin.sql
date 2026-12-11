ALTER TABLE public.participant_registrations
  ADD COLUMN admin_status text NOT NULL DEFAULT 'received'
    CHECK (admin_status IN ('received', 'contacted', 'confirmed', 'cancelled')),
  ADD COLUMN admin_notes text NOT NULL DEFAULT ''
    CHECK (length(admin_notes) <= 4000),
  ADD COLUMN admin_updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN admin_updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.sponsorship_requests
  ADD COLUMN admin_status text NOT NULL DEFAULT 'received'
    CHECK (admin_status IN ('received', 'in_progress', 'accepted', 'declined')),
  ADD COLUMN admin_notes text NOT NULL DEFAULT ''
    CHECK (length(admin_notes) <= 4000),
  ADD COLUMN admin_updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN admin_updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

REVOKE ALL ON public.participant_registrations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sponsorship_requests FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.participant_registrations TO service_role;
GRANT ALL ON public.sponsorship_requests TO service_role;

COMMENT ON COLUMN public.participant_registrations.admin_status IS
  'Private processing status maintained by authorized site administrators.';
COMMENT ON COLUMN public.participant_registrations.admin_notes IS
  'Private internal notes; never returned to public forms or website visitors.';
COMMENT ON COLUMN public.sponsorship_requests.admin_status IS
  'Private processing status maintained by authorized site administrators.';
COMMENT ON COLUMN public.sponsorship_requests.admin_notes IS
  'Private internal notes; never returned to public forms or website visitors.';
