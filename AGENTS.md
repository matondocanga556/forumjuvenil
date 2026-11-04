<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application rules
- Use a shared EventLayout and event data module for public event pages to keep identity and confirmed facts consistent.
- Validate public exhibitor submissions with the shared Zod schema; store through a server function in a private RLS-locked table, never expose applicant records to visitors.
- Participant and sponsorship forms use shared validation and private server-side storage before copying to Google Sheets; record sync failures without losing submissions.
- Keep historical exhibitor records and reject the retired endpoint; redirect the existing exhibitor URL to sponsorship to preserve published links.
