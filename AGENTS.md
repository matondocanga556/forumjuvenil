# Project instructions

## GitHub and Vercel

- GitHub (`matondocanga556/forumjuvenil`) is the source of truth; `main` is the production branch.
- The public site is hosted on Vercel at https://forumjuvenil.vercel.app.
- Use GitHub and Vercel for source control and deployment; do not use a Lovable editor or deployment workflow.
- Vercel blocks deployments when the commit author's email is not associated with a GitHub account. Ensure the local Git author email is valid for the connected account.
- Never rewrite published history: do not force push, rebase, amend or squash commits that have already been pushed.

## Application rules

- Use a shared EventLayout and event data module for public event pages to keep identity and confirmed facts consistent.
- Validate public exhibitor submissions with the shared Zod schema; store through a server function in a private RLS-locked table, never expose applicant records to visitors.
- Participant and sponsorship forms use shared validation and private server-side storage before copying to Google Sheets; record sync failures without losing submissions.
- Keep historical exhibitor records and reject the retired endpoint; redirect the existing exhibitor URL to sponsorship to preserve published links.
