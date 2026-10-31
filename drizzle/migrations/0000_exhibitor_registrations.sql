CREATE TABLE public.exhibitor_registrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference text NOT NULL UNIQUE,
 organization text NOT NULL CHECK (char_length(organization) BETWEEN 2 AND 150),
 contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 2 AND 100),
 email text NOT NULL CHECK (char_length(email) <= 255),
 phone text NOT NULL CHECK (char_length(phone) BETWEEN 9 AND 25),
 category text NOT NULL CHECK (category IN ('Empresa','Startup','Instituição','Organização da sociedade civil','Outro')),
 description text NOT NULL CHECK (char_length(description) BETWEEN 10 AND 1500),
 website text NOT NULL DEFAULT '',
 needs text NOT NULL DEFAULT '' CHECK (char_length(needs) <= 1000),
 consent boolean NOT NULL CHECK (consent = true),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.exhibitor_registrations TO service_role;
REVOKE ALL ON public.exhibitor_registrations FROM anon, authenticated;
ALTER TABLE public.exhibitor_registrations ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.exhibitor_registrations IS 'Private public-form submissions; only validated server submission uses service role. No visitor reads.';