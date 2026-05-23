# Literature Dashboard

Next.js dashboard for weekly literature monitoring related to an ACP manuscript on western Tibetan Plateau / Ngari PM1 and NR-PM1 aerosol chemistry, pre-monsoon pollution plumes, biomass burning and wildfire smoke, secondary formation, photochemical aging, and oxidative environment.

## Features

- Searches OpenAlex, Crossref, and Semantic Scholar.
- Reads keywords, journal whitelist, tags, and manuscript-section rules from `config/keywords.yaml`.
- Supports 7, 14, and 30 day search windows.
- Deduplicates by DOI and normalized title.
- Scores relevance from 0 to 100.
- Auto-tags papers by ACP-relevant themes.
- Generates Chinese AI summaries with OpenAI API.
- Provides Dashboard, Literature List, Literature Detail, Weekly Summary, and Writing Assistant pages.
- Sends a weekly email containing only compact summaries and dashboard links.
- Includes GitHub Actions and Vercel Cron examples.

## Local setup

```bash
cd literature-dashboard
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Create `.env.local` locally and configure repository secrets/variables in GitHub or Vercel.

Required for AI summaries:

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-mini
```

Recommended for APIs:

```bash
SEMANTIC_SCHOLAR_API_KEY=...
CROSSREF_MAILTO=your-email@example.com
```

Required for weekly email:

```bash
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
MAIL_FROM="Literature Dashboard <literature@example.com>"
MAIL_TO=you@example.com
APP_BASE_URL=https://your-vercel-app.vercel.app
```

Required for protected Vercel Cron route:

```bash
CRON_SECRET=replace-with-a-random-string
```

## Refresh literature data

```bash
npm run refresh -- --days 7
npm run refresh -- --days 14
npm run refresh -- --days 30
npm run refresh -- --days 14 --email
```

The refresh command writes `data/literature.json`. If `OPENAI_API_KEY` is missing, papers are still collected and fallback summaries are written.

## GitHub Actions weekly update

The workflow in `.github/workflows/weekly-literature.yml` runs every Monday at 01:00 UTC, which is Monday 09:00 in Asia/Shanghai. It:

1. Installs dependencies.
2. Runs `npm run refresh -- --days 14 --email`.
3. Commits the updated `data/literature.json`.

Configure these GitHub Secrets:

- `OPENAI_API_KEY`
- `SEMANTIC_SCHOLAR_API_KEY`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_TO`

Configure these GitHub Variables:

- `OPENAI_MODEL`
- `CROSSREF_MAILTO`
- `MAIL_FROM`
- `APP_BASE_URL`

## Vercel deployment

1. Push this project to GitHub.
2. Import it in Vercel.
3. Add the environment variables listed above.
4. Deploy.

`vercel.json` registers a Monday 01:00 UTC cron route at `/api/cron/weekly-update`. The Vercel route fetches fresh results and sends the email. For persistent website data, prefer the GitHub Actions workflow because it commits `data/literature.json` back to the repository and triggers a redeploy.

## Configuration

Edit `config/keywords.yaml` to tune:

- Query terms by region, aerosol species, and processes.
- Journal whitelist.
- Automatic tag synonyms.
- Recommended manuscript sections: `Introduction`, `3.1`, `3.3`, `3.4`, and `Discussion`.

## Status fields

The UI displays four statuses: `saved`, `cited`, `ignore`, and `read later`. The current starter implementation stores status in `data/literature.json`. For multi-device editing, connect a database such as Vercel Postgres, Supabase, or SQLite with a small API route.
