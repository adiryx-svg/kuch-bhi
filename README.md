# The Blackthorn Affair — A Murder at Ashcombe Hall (1928)

A single-player, Victorian/1928 vintage-paper detective case file built for **Detective Missi** using **Next.js (App Router)**, **Tailwind CSS**, **Drizzle ORM**, and **PostgreSQL**.

Every paper grain, rubber stamp, brass clasp, wax seal, foxing spot, coffee ring, and suspect silhouette portrait is rendered purely in CSS and inline SVG — zero remote images and well under 1.5 MB of static assets.

---

## 1. Local Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (local or managed)

### Environment Variables
Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | `postgresql://postgres:postgres@127.0.0.1:5432/app_db` | PostgreSQL connection string for session progress & accusation rate limiting. |
| `ACCESS_CODE` | No | *(empty — site open)* | Optional shared clearance code presented as a 1928 Records Office slip on the closed folder. |
| `PERSONAL_MESSAGE` | No | `[ADD YOUR PERSONAL MESSAGE HERE]` | Personal message rendered to Detective Missi on the unlocked **Case Closed** page (supports line breaks). |
| `SECRET_FILE_PATH` | No | `server/secret.json` | Path (relative to project root or absolute) to the server-only answer key, Tier 2–3 hints, and post-solve solution recap. |

### Install, Build & Run
```bash
npm install
npx drizzle-kit push   # Creates case_sessions & accuse_rate_limits tables (also auto-ensured on startup)
npm run build
npm start
```

For local development with hot reload:
```bash
npm run dev
```

Visit `http://localhost:3000`.

---

## 2. Editing `PERSONAL_MESSAGE`

Update `PERSONAL_MESSAGE` in your `.env` file (or your hosting provider's Environment tab):

```env
PERSONAL_MESSAGE="Happy birthday, Missi — you always spot the details everyone else misses."
```

Restart the server (`npm start`). The new message is read dynamically at request time by `GET /api/final` once the case is solved.

---

## 3. Editing Story Text & Secret Key

- **Public story content (`content.json`)**: Contains all verbatim story prose for Pages 0–6, Tier 1 hints, Page 8 closing text, and the 7 accusation question prompts/options. Both the server component and API routes reload `content.json` automatically whenever its file modification time changes.
- **Server-only answer key (`server/secret.json`)**: Git-ignored and excluded from static serving (never inside `public/` and never imported by client components; enforced via `server-only`). Holds:
  - The 7 correct option IDs (`answers`)
  - The required supporting evidence IDs (`requiredEvidence`) and max cap (`maxEvidenceCount`)
  - Tier 2 and Tier 3 hints for all 7 suspects (`hints`)
  - The full post-solve solution recap (`solutionRecap`)

See `server/secret.example.json` for the exact spoiler-free structure when provisioning a new host.

---

## 4. API Endpoints

| Method & Path | Behaviour |
| --- | --- |
| `GET /api/access` / `POST /api/access` | Checks or validates the optional `ACCESS_CODE` using timing-safe comparison and rate limiting. |
| `GET /api/content` | Returns public story content (Pages 0–6, envelope shells, accusation prompts) only after access clearance. Never includes Tier 2–3 hints, Page 8, or the answer key. |
| `GET /api/progress` / `PUT /api/progress` / `DELETE /api/progress` | Loads, saves, or resets Missi's examined items, board layout, red-string connections, cleared suspects (requiring a non-empty evidence reason), timeline notes, 13-question notes, and pocket notebook. Identified by a random `httpOnly` cookie (`blackthorn_sid`). Server-authoritative fields (`solved`, `hintsOpened`, `accusationAttempts`, `accessGranted`) can never be overwritten via `PUT`. |
| `POST /api/hint` | Returns a suspect's hint for `tier` (`1`, `2`, or `3`) only if the preceding tier for that suspect has already been unsealed (returns `403` otherwise). |
| `POST /api/accuse` | Rate-limited (5 per minute / 15 per 15 minutes per session & IP, returning `429` with `Retry-After`). Grades the 7 answers and supporting `EV-##` bundle against `server/secret.json`. Returns per-question booleans and an in-world Inspector message without ever revealing the right answer for a wrong question. Marks the session solved only when all 7 answers and the evidence bundle pass. |
| `GET /api/final` | Returns the Page 8 closing text, `PERSONAL_MESSAGE`, hint count, and solution recap **only** if the session is solved; otherwise returns `403`. |
| `GET /api/health` | Healthcheck verifying PostgreSQL connectivity. |

---

## 5. Deploying to Render or Railway

### Render
1. Push the repository to GitHub (`server/secret.json` is `.gitignore`d and will **not** be committed).
2. Create a **PostgreSQL** database on Render and copy its internal `DATABASE_URL`.
3. Create a **Web Service** pointing to your repo:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add a **Secret File** in Render mounted at `/etc/secrets/secret.json` containing the contents of your local `server/secret.json`.
5. Set Environment Variables:
   - `DATABASE_URL` = *(your Render Postgres URL)*
   - `SECRET_FILE_PATH` = `/etc/secrets/secret.json`
   - `PERSONAL_MESSAGE` = *(your personal message for Detective Missi)*
   - `ACCESS_CODE` = *(optional shared code)*

### Railway
1. Create a new project in Railway and provision a **PostgreSQL** plugin.
2. Add your GitHub repo service and link `DATABASE_URL`.
3. Provision `server/secret.json` via a mounted Railway volume (e.g. `/app/secrets/secret.json`) and set `SECRET_FILE_PATH=/app/secrets/secret.json`.
4. Configure `PERSONAL_MESSAGE` and optional `ACCESS_CODE` in Railway **Variables**.
5. Build command: `npm install && npm run build`; Start command: `npm start`.

*(Note: database tables are idempotently created automatically on first request via `src/db/ensure.ts`, and you can also run `npx drizzle-kit push` anytime.)*

---

## 6. Key Design Decisions

- **Strictly server-only secrets**: `src/lib/server-data.ts` uses `import "server-only"` and reads `server/secret.json` via Node `fs.readFileSync`. Tier 2–3 hints, the answer key, and even Page 8 closing text are withheld from client bundles and HTML until legitimately unlocked via `/api/hint` or `/api/final`.
- **Anti-tamper progress endpoint**: `PUT /api/progress` uses an explicit Zod allow-list (`folderOpened`, `activeTab`, `examinedItems`, `clearedSuspects`, `boardLayout`, `timelineNotes`, `questionNotes`, `notebookText`) and strips any attempt to write `solved`, `hintsOpened`, `accusationAttempts`, or `accessGranted`.
- **Single-player tactile ergonomics**: Pure CSS/SVG wood grain, `feTurbulence` paper noise, deckle clip-paths, broken-ink rubber stamps, bespoke woodcut SVG silhouettes, raking desk-lamp inspection on `EV-11`, live magnifying loupe on `EV-02`, charred hearth scrap on `EV-06`, optional Web Audio stamp thump (muted by default), WCAG AA contrast, visible tarnished-brass focus outlines, `prefers-reduced-motion` support, and a clean black-on-white `@media print` dossier.
- **Offline safety net**: Progress writes immediately/debounced to PostgreSQL via `/api/progress` and mirrors mutable notes to `localStorage` as an offline fallback.
- **Evidence bundle grading**: Validates that all 7 core exhibits (`EV-01`, `EV-02`, `EV-03`, `EV-10`, `EV-11`, `EV-12`, `EV-13`) are selected while rejecting a blind "tick all 15" submission (`maxEvidenceCount: 14`), permitting additional relevant supporting exhibits like `EV-04`, `EV-05`, `EV-06`, `EV-09`, `EV-14`, and `EV-15`.

---

## 7. Story Inconsistencies Flagged (Preserved Verbatim)

Per instructions, **no story prose was rewritten or silently altered**. The following minor internal discrepancies exist in the source text and are kept exactly as written:

1. **Duty book door-forced time (`EV-11` vs. Pages 1 & 5)**: Page 1 and Page 5 record Mrs Bell knocking at `10:42 PM` and the door being forced at `10:48 PM`, whereas `EV-11` writes `"10:42 — Study door forced."` (plausibly attributable to Mrs Bell writing from memory the next morning).
2. **Arthur Pembroke's billiard room departure (Page 2 vs. Page 3)**: Page 2 gives his alibi as `9:00–10:00 PM`, whereas his Page 3 witness statement says `"until I heard the clock strike nine, then I went upstairs."`
3. **Lady Beatrice's interview slip (Page 2 vs. Answer Key)**: In Page 2's 15 December interview, she references `"that account of his for two years under that ridiculous name"` and when asked `"Which name?"` replies `"I could not tell you. Servants' gossip."` — revealing premature awareness that an alias exists, though the private Answer Key summarizes this as `"naming the account's alias on 15 December"`.
4. **Mrs Bell's silverware time (Page 3 vs. `EV-11`)**: Page 3 states `9:40 by the hall clock`; `EV-11` logs `9:35`.
5. **Medicine bottle remaining volume (`EV-14`)**: Dispensed `3 December` with instructions `"Bottle should last about twenty-one days"`. By `14 December` (11 nights later — just over half of 21 days), `EV-14` states `"the bottle should have been nearly full. It was half full."`
6. **Time of village purchase (`EV-02` vs. Answer Key)**: The private Answer Key cites `"about 2:40"`, while the public pharmacy ledger (`EV-02`) gives the date (`11 Dec`) without a clock hour.
7. **Discovery date of bank letters (`EV-12` vs. Answer Key)**: The Answer Key states police found Julian's bank letters on `16 December`; public `EV-12` does not state the discovery date explicitly.
8. **10:15 PM study knocks (Page 7 Hint 3 vs. public pages)**: Dr Marsh's Tier 3 hint specifies he knocked at `10:15`, whereas public pages mention only the `10:20` raised voices.
9. **Thomas Reed's profile layout (Page 2)**: Unlike the other six dossiers, Thomas Reed's entry omits an explicit `"Apparent motive:"` heading; the omission is kept verbatim.
