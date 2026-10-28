# Innertube Retriever Express Server

Express API for YouTube InnerTube transcript fetch and local video library persistence.

Default port: **3048** (Luckee Hub uses the same when launching Innertube).

## Quick start

### 1. Postgres

Use a local database named `innertube` (Homebrew Postgres 16 is typical):

```bash
brew services start postgresql@16
createdb innertube   # skip if it already exists
```

### 2. Express

```bash
cp .env.example .env
# Set DATABASE_URL=postgresql://YOUR_MAC_USERNAME@127.0.0.1:5432/innertube
psql "$DATABASE_URL" -f migrations/setup.sql
npm install
npm run dev
```

Health: `curl http://localhost:3048/api/health`

### 3. Web companion

See [innertube-web](https://github.com/Luckee-Core/innertube-web). Set `NEXT_PUBLIC_INNERTUBE_EXPRESS_URL=http://localhost:3048`.

With Luckee Hub, use the project **Setup database** flow or the steps above, then **Run** (web often on port **3049**).

## API overview

| Mount | Purpose |
|-------|---------|
| `GET /api/health` | Liveness (no database) |
| `POST /api/transcript` | Fetch transcript only (no database) |
| `GET /api/data/videos` | List saved videos |
| `POST /api/data/videos/from-url` | Fetch transcript + persist |
| `GET /api/data/videos/:id` | Single video |
| `POST /api/data/videos/:id/refetch-transcript` | Re-fetch and update |
| `POST /api/data/videos/:id/generate-summary` | Generate structured transcript summary |
| `GET /api/data/videos/:id/summary/latest` | Latest completed summary (or `data: null`) |
| `GET /api/data/ai-prompts/list` | Versioned summary flow prompts (read-only) |
| `GET /api/data/exchange-registry/list?limit=` | Registry-backed AI exchanges with estimated USD |

**Existing databases:** after `setup.sql`, also run `psql "$DATABASE_URL" -f migrations/004_ai_prompts_and_exchange_registry.sql` for prompts, registry, and cost rates. Fresh `setup.sql` includes the same DDL.

After pulling, on DBs that had transcript chat: `psql "$DATABASE_URL" -f migrations/drop_video_transcript_chat.sql` then `psql "$DATABASE_URL" -f migrations/setup.sql`.

## Environment

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Postgres connection string |
| `ANTHROPIC_API_KEY` | For summary | Server-only; Generate summary |
| `PORT` | No | Default `3048` |
| `PG_POOL_MAX` | No | Pool size (default `10`) |
| `TRANSCRIPT_SUMMARY_MODEL` | No | Default `claude-sonnet-4-6` |
| `TRANSCRIPT_SUMMARY_TEMPERATURE` | No | Default `0.2` |
| `TRANSCRIPT_SUMMARY_MAX_TOKENS` | No | Default `8192` |
| `TRANSCRIPT_SUMMARY_MAX_TRANSCRIPT_CHARS` | No | Default `120000` |

Each **Generate summary** click creates a new three-table ledger row; the UI shows the latest completed result only.

## Scripts

- `npm run dev` — development with nodemon
- `npm start` — ts-node
- `npm run build` — compile TypeScript

## License

MIT
