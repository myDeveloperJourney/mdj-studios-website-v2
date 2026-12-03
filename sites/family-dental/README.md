# Family Dental demo

Fictional dental office website for an MDJ Studios demo. It is not a real dental office. Do not enter real health information or personal details.

The app lives in `sites/family-dental` and deploys as its own Vercel project. It does not change the main MDJ Studios site.

## Run locally

From this folder:

```bash
npm install
npx playwright install chromium
npm run dev
```

The dev server uses port 3210.

Production build:

```bash
npm run build
npm run start
```

## Office content

Office facts are read only from `content/`. Do not copy those facts into components. Site chrome (navigation, demo banner, footer lines, form labels) lives in the app.

| File | Fields |
| --- | --- |
| `content/home.md` | `headline`, `intro`, `hours_at_a_glance`, `primary_cta` |
| `content/hours.md` | `day`, `open`, `close`, `holiday_notes` |
| `content/location.md` | `name`, `street`, `city`, `region`, `postal_code`, `phone`, `email`, `parking_or_transit`, `map_note` |
| `content/services.md` | `name`, `short_description` |
| `content/insurance.md` | `plan_name`, `notes` |
| `content/new-patients.md` | `steps`, `what_to_bring`, `notes` |
| `content/policies.md` | `policy_name`, `policy_text` |
| `content/team.md` | `name`, `role`, `short_bio`, `avatar` |
| `content/faq.md` | `question`, `answer` |

`home.md` sets `hours_at_a_glance` to `hours.md`. The home page then reads hours from `hours.md` instead of keeping a second copy.

Values that still need the Dec 4 office spec and the Dec 7 office docs are marked `PLACEHOLDER`. Replace the whole value. Leave the field names as they are. The public name in `location.md` is already Family Dental. Team roles are two Dentist entries and one Hygienist entry. Names, bios, hours, address, services, plans, policies, and questions are still markers.

`avatar` must stay empty, or be a local file under `/illustrations/` whose name is lowercase letters, numbers, and hyphens, ending in `.svg`. Do not use a photograph of a real person.

A missing or empty content file does not crash the build. The affected page shows an empty state and does not invent office facts.

The appointment form keeps the thank-you on screen only. It does not store, email, or send the submission.

Photographs live in `public/images/`. Credits, authors, and licenses are in `IMAGE-CREDITS.md`. Team marks are drawings. A photograph is never presented as a staff member.

## Checks

Build first, then run the named checks:

```bash
npm run build
npm run checks
```

The script starts the built app on port 3210, then runs C-PAGES, C-SOURCE, C-BANNER, C-REQUEST, C-SLOT, C-REFUSE, C-HEALTH, C-BLANK, C-FIELDS, C-CHAT, C-FOOTER, C-A11Y, C-PLACEHOLDER, C-SCOPE, and C-MISSING.

C-PLACEHOLDER fails while `PLACEHOLDER` remains in the content files and on the rendered pages. That failure is expected until the office copy replaces those values. Do not treat the preview as ready to merge while it fails.

Screenshots are written to `/opt/cursor/artifacts` when that folder can be created. Set `ARTIFACT_DIR` to write them somewhere else. Set `BASE_URL` to use a server that is already running.

## Vercel project

Create a new Vercel project. Do not point the existing MDJ Studios project at this folder.

- Root directory: `sites/family-dental`
- Framework preset: Next.js
- Node.js version: 22.x
- Install command: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`
- Build command: `npm run build`
- Output directory: leave empty (Next.js default)
- Ignored Build Step: `git diff --quiet HEAD^ HEAD -- .`

That ignore command exits 0 when this folder did not change (Vercel skips the build) and exits 1 when it did (Vercel builds). It runs with the project root directory as the working directory.

The main MDJ Studios project should keep building this pull request. For later commits that only touch this folder, its Ignored Build Step can be:

```bash
if ! git rev-parse --verify HEAD^ >/dev/null 2>&1; then exit 1; fi
if git diff --name-only HEAD^ HEAD | grep -qvE '^sites/family-dental/'; then exit 1; else exit 0; fi
```

Exit 1 builds. Exit 0 skips. Do not enable that on the main project until this pull request has a preview, because this pull request also changes the root TypeScript and ESLint config.
