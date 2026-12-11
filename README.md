# Voxera

**AI-Powered Speech Intelligence & Multimodal Emotion Analysis**

Voxera is a full-stack Next.js web application that transcribes spoken audio, extracts real-time acoustic features in the browser, and combines linguistic and vocal signals to deliver explainable emotion analysis and speech behavior insights.

---

## Features

- **Speech Analyzer (`/speech-analyzer`)**
  - Record live speech from your microphone or upload audio files (up to 15 MB).
  - Extracts acoustic measurements directly in the browser using the Web Audio API: duration, RMS vocal energy, energy variation, median pitch (Hz), pitch variation, voiced ratio, and pause count.
- **Speech-to-Text & Parallel AI Analysis (`/api/analyze`)**
  - Transcribes audio with Groq Whisper (`whisper-large-v3`).
  - Runs parallel LLM pipelines (default `openai/gpt-oss-120b` via Groq) for:
    - **Emotion Analysis** across a 21-emotion taxonomy (`happy`, `sad`, `angry`, `fearful`, `disgusted`, `surprised`, `neutral`, `anxious`, `frustrated`, `excited`, `calm`, `confident`, `nervous`, `bored`, `confused`, `embarrassed`, `relieved`, `hopeful`, `worried`, `amused`, `disappointed`) with sentiment, tone, and quoted transcript evidence.
    - **Speech Intelligence** evaluating speaking pace, sentence length, filler words, repetition count, pauses/hesitations, vocabulary characteristics, clarity indicators, and speech-vs-voice alignment.
- **Emotion Analysis View (`/emotion-analysis`)**
  - Primary and secondary emotion confidence scores, emotional keywords, spoken transcript, probability distribution bars, and explainable linguistic + vocal evidence.
- **Speech Insights View (`/speech-insights`)**
  - Multimodal Speech vs. Voice comparison, Voice Profile acoustic metrics (pitch, energy, speech rate in WPM, pause frequency, vocal variation), and explainable-AI factor breakdown.
- **Analytics Dashboard (`/dashboard`)**
  - Summary metrics (total analyses, average confidence, most common emotion, latest session date) alongside interactive Recharts trend and distribution charts.
- **History & Account Management (`/history`, `/settings`)**
  - Strictly user-isolated SQLite history with expandable details, single-record deletion, and clear-all functionality.
  - Authentication via `bcryptjs` password hashing, signed `httpOnly` JWT cookies (`jose`), route-guarding `middleware.ts`, and optional SMTP email verification (`nodemailer`).

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & Charts:** Tailwind CSS, Recharts
- **Database:** SQLite via `better-sqlite3` (WAL mode, foreign keys enabled)
- **Auth & Email:** `jose` (HS256 JWT cookies), `bcryptjs`, `nodemailer`
- **AI / Speech APIs:** Groq API (`whisper-large-v3` for STT + Chat Completions for emotion & speech pattern analysis)

---

## Project Structure

```text
app/
├── page.tsx                         # Public landing page
├── login/ & signup/                 # Authentication pages
├── (app)/                           # Protected app routes (sidebar layout)
│   ├── dashboard/page.tsx           # Overview metrics & Recharts visualizations
│   ├── speech-analyzer/page.tsx     # Mic recording & audio upload studio
│   ├── emotion-analysis/page.tsx    # Detailed emotion & evidence view
│   ├── speech-insights/page.tsx     # Speech vs. voice & acoustic profile view
│   ├── history/page.tsx             # Saved analyses management
│   └── settings/page.tsx            # User profile & logout
└── api/
    ├── analyze/route.ts             # Audio transcription + parallel AI analysis
    ├── auth/[action]/route.ts       # Login, signup, logout
    ├── auth/verify/route.ts         # Email verification callback
    └── history/                     # Clear all & delete by ID endpoints
components/                          # UI components (Recorder, Charts, Result, AuthForm, etc.)
lib/                                 # SQLite DB, JWT session, emotion fusion & speech helpers
middleware.ts                        # Route protection for authenticated pages
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
cp .env.local.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `AUTH_SECRET` | Yes (prod) | Secret for signing JWT session cookies (generate with `openssl rand -base64 32`) |
| `GROQ_API_KEY` | Yes | Groq API key for Whisper transcription and LLM analysis |
| `GROQ_EMOTION_MODEL` | No | Groq model override (defaults to `openai/gpt-oss-120b`) |
| `DATABASE_PATH` | No | Path to SQLite database file (defaults to `voxera.db`) |
| `APP_URL` | No | Base application URL (defaults to `http://localhost:3000`) |
| `SMTP_URL` | No | SMTP connection string for email verification (if omitted, accounts auto-verify) |
| `SMTP_FROM` | No | Sender address for verification emails |

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The SQLite database (`voxera.db`) and tables (`users`, `analyses`) are created automatically on first startup.

---

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production application (with typecheck & lint)
- `npm run start` — Start the production server

---

## Deployment Notes

Voxera stores user accounts and speech analyses in a local SQLite file (`better-sqlite3`). Deploy on a host with a persistent filesystem (e.g., a VPS, Docker volume, or Railway/Render persistent disk) rather than stateless serverless functions.
