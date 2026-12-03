# Smart Dictation (Vercel build)

Deployable build of the Smart Dictation prototype for ChatGPT India (NextLeap case study).

- `index.html` – the app (React, built into one file)
- `pcm-worklet.js` – microphone audio processing
- `api/index.js` – the API (Express, bundled): health, transcribe, cleanup, chat
- `vercel.json` – routes `/api/*` to the API

Set `OPENAI_API_KEY` in Vercel → Project → Settings → Environment Variables. Never put the key in these files.
Optional: `RATE_LIMIT_PER_MIN` (default 30), `DAILY_VOICE_MINUTES` (default 30).
Full source, tests and docs are in the main project zip.
