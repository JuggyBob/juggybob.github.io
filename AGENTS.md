# AGENTS.md — working agreement for this repository

## Main internal directory

The main internal development directory is `A:\Projects\Active\JuggyBobWebsite`.
This is the Astro portfolio site for JuggyBob. All paths in this file are relative
to that directory unless an absolute path is shown.

Only this repository should be modified. All nine application repositories and
the `JuggyBob/JuggyBob` profile repository are read-only references.

## Architecture documentation

Architecture notes live under `docs/`:

- `docs/FULL_ARCHITECTURE.md` is the single index for future agents and contributors.
- `docs/architecture/*.md` are per-area deep dives written by dedicated explorers.

The per-area reports are:

- `docs/architecture/01-project-scaffold-and-deployment.md`
- `docs/architecture/02-data-projects.md`
- `docs/architecture/03-data-infrastructure.md`
- `docs/architecture/04-layout-base.md`
- `docs/architecture/05-nav-and-menu.md`
- `docs/architecture/06-footer-social.md`
- `docs/architecture/07-homepage.md`
- `docs/architecture/08-routing-and-pages.md`
- `docs/architecture/09-project-hero-and-get-it.md`
- `docs/architecture/10-cards-and-stars.md`
- `docs/architecture/11-content-components.md`
- `docs/architecture/12-galaxy-and-orbit.md`
- `docs/architecture/13-scroll-ruler.md`
- `docs/architecture/14-global-css-foundations.md`
- `docs/architecture/15-css-responsive-and-assets.md`

**IMPORTANT:** `docs/` explains the architecture, but it is **not the source of truth**.
Documentation can become stale. If there is any discrepancy between `docs/` and the
actual code, **the code is right**. Always inspect the current files, line numbers,
`git status`, and the running build before relying on a documented claim.

## Documentation duty on public releases

For each new public release, every agent that makes changes **must** document each
file's role and its behaviour in an extremely detailed, line-by-line way, explaining
what the file does and why it is structured that way.

This documentation duty applies **ONLY IF THE USER ASKS**. Do not generate or rewrite
architecture documentation unprompted; do exactly what the user requests for the
current task.

## Working style

- Preserve the existing visual identity and architecture unless the user explicitly
  asks for a redesign.
- Verify changes with a production build (`npm run build`) before committing.
- When publishing, check the GitHub Actions deployment and the live site rather than
  assuming a successful push means a successful release.
