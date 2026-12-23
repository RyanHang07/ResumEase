# ResumEase

Parse-first resume editor for software internship applications. Edit structured JSON, compile ATS-safer LaTeX/PDF, and get a checklist of flaws you can write back into the resume, including JD keyword gaps. Built to round-trip with Claude through the same JSON.

[![CI](https://github.com/RyanHang07/ResumEase/actions/workflows/ci.yml/badge.svg)](https://github.com/RyanHang07/ResumEase/actions/workflows/ci.yml)

## Features

- Schema v2 resume model with migration from v1
- Server-side LaTeX compile from `{ resume, templateId }` only (no client `latexCode`)
- Parse readiness score, checklist, PDF round-trip extract checks
- Evidence checks: project links, unbacked skills, tutorial names, optional link verify
- Target job: literal JD keyword gap + duplicate tailored cloud save
- `name` field drives export file names (`<name>.pdf`, `.json`, `.docx`, `.tex`) and the cloud save name
- Claude tab: paste JSON, a ```json block, or a link, or drop a `.json` file; optional auto-download of the PDF; copy JSON, a one-click link, or the JSON contract for Claude
- One-click links: `https://resum-ease.vercel.app/?download=pdf#data=<base64url(minified JSON)>`
- Cloud saves (signed in): same name overwrites, up to 100, removed after 90 days untouched; pin one as the base resume (never expires)
- Tailor guard: JSON loaded in the Claude tab is checked against the pinned base (frozen fields, bullet length, metrics, skills only added, no em dashes); warns, never blocks
- Fit check: a pasted JD is graded A/B/C from resume facts (student-only, grad window, years, clearance, languages, onsite location), kept out of the parse score
- Tailoring skill for Claude: [`docs/resume-tailor/SKILL.md`](docs/resume-tailor/SKILL.md)
- ATS parser lenses (Workday, Taleo, Lever, iCIMS, SuccessFactors, Greenhouse)
- Templates: Classic, Compact, Academic, Dense

## Run locally

```bash
npm install
cp .env.example .env.local   # Clerk + Blob; preview works without them
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

See [`.env.example`](.env.example). Brief:
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk browser key |
| `CLERK_SECRET_KEY` | Clerk server key (cloud saves) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob for signed-in saves |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Optional. Upstash Redis (Vercel Marketplace) so rate limits hold across server instances; without them each instance counts on its own |

Anonymous PDF preview works without Clerk. Saving tailored copies requires auth + Blob.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest |

## Architecture (short)

Client holds the resume in Zustand (no silent localStorage). Templates generate LaTeX server-side in `/api/compile`. Parse analysis runs in the browser against the JSON (and optional PDF text extract). Cloud resumes live in private Vercel Blob under the Clerk user id.

## Docs

Claude tailoring contract: [`docs/resume-tailor/SKILL.md`](docs/resume-tailor/SKILL.md) and [`docs/resume-tailor/TAILOR-GUARD.md`](docs/resume-tailor/TAILOR-GUARD.md). Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Privacy

The resume lives in the browser tab only (nothing in localStorage). The tab asks before closing only if you edited and haven't downloaded or saved since. Compiling sends the resume JSON to `/api/compile`, which renders LaTeX on the server and compiles it with the public LaTeX service at `latex.ytotech.com`. Analytics events carry only the page path, never the `#z=` / `#data=` resume payload.

## License

MIT. See [`LICENSE`](LICENSE).
