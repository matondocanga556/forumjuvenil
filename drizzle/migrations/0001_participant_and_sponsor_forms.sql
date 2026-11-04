CREATE TABLE public.participant_registrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reference text NOT NULL UNIQUE, full_name text NOT NULL, email text NOT NULL, phone text NOT NULL, province text NOT NULL, institution text NOT NULL DEFAULT '', profile text NOT NULL, workshops text[] NOT NULL DEFAULT '{}', hackathon boolean NOT NULL DEFAULT false, contest boolean NOT NULL DEFAULT false, youth_network boolean NOT NULL DEFAULT false, newsletter boolean NOT NULL DEFAULT false, consent boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), sheets_synced_at timestamptz, sheets_error text
);
GRANT ALL ON public.participant_registrations TO service_role;
ALTER TABLE public.participant_registrations ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.sponsorship_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reference text NOT NULL UNIQUE, organization text NOT NULL, contact_name text NOT NULL, email text NOT NULL, phone text NOT NULL, level text NOT NULL, message text NOT NULL, consent boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), sheets_synced_at timestamptz, sheets_error text
);
GRANT ALL ON public.sponsorship_requests TO service_role;
ALTER TABLE public.sponsorship_requests ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.exhibitor_registrations IS 'DEPRECATED: independent exhibitor applications retired; participation now through participant_registrations and sponsorship_requests. Historical rows preserved.';