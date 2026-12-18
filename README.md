# Sahchari — functional prototype

A women's health companion for India (English and Hindi draft). Two doors on Home:
**Is this normal?** (period / menopause check → result → share card) and
**I'm seeing a doctor** (visit kit → record → summary → plan → reminders → progress).

Source of truth for the design: *Sahchari screen designs – User journey.pdf*.

## Screen sizes and the two versions

| Version | Build | Behaviour |
|---|---|---|
| **Phone** | `npm run build:phone` → `dist-phone/index.html` | Always the phone layout. Fills an Android phone screen; on a laptop it shows as a 390 × 844 phone (shrunk evenly if the window is short). |
| **Web** | `npm run build:artifact` → `dist-artifact/index.html` | Adapts: phone layout under 1024 px wide; from 1024 px (Chrome, Edge on a laptop) navigation on the left, the picture large in the middle, content on the right. |

Text size follows the browser's or phone's own font-size setting, and Profile → **Text size** (Standard / Large / Extra large) enlarges it further.

## Voice controls

- A speaker button on every screen (and in the web side panel) mutes or unmutes the voice assistant. Muting stops speech at once and is remembered.
- Profile has two switches: **Read screens aloud** and **Speak button** (off hides the Speak button).
- The microphone only turns on when she taps Speak or Record. "Hear this" reads aloud only when tapped.

## Pictures

Illustrations are drawn in code (SVG) in `src/art/world.tsx` (scenery, stepping-stone path, signpost, the woman and the doctor) and `src/art/scenes.tsx` (one scene per screen). See all scenes with `npx vite` and open `/dev/gallery.html` (`?woman=1` for her poses). `src/art/iso.tsx` is the old art and is no longer used.

## Two versions

| Version | How to build | Sign-in |
|---|---|---|
| **Demo** (Claude artifact) | `npm run build:artifact` → `dist-artifact/index.html` (one file) | Labelled demo account only, fictional data |
| **Real** (Vercel) | `npm run build` → `dist/` | Google, email code; phone code when an SMS provider is set up |

## Run on your computer

```
npm install
npm run dev
```

Settings go in `.env.local` (never commit it):

```
VITE_SUPABASE_URL=https://bmnhpulutorcjrfuugwh.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_PHONE_AUTH=false
```

Only the *publishable* key goes in the app. The secret (service-role) key and the Google client secret are never used here.

## Tests

```
npm run build:artifact
node tests/e2e.mjs        # 30 checks in Microsoft Edge, phone size, fake microphone
node tests/hindi.mjs      # Hindi screens at 360×800, sideways-overflow check
npm run build
node tests/real-auth.mjs  # Google button hands off to Supabase → Google (PKCE)
npm run build:artifact
node tests/viewer-save.mjs   # share card inside the Claude viewer: saved / declined / unavailable
node tests/viewer-voice.mjs  # Speak and read-aloud inside the Claude viewer
node tests/voice-control.mjs # mute, voice switches, 390×844 phone and web layouts
node tests/templates.mjs     # phone and web versions in Edge and Chrome; text size
```

Screenshots are saved in `tests/shots/` and `tests/shots-hi/`.

## Where data lives

| Data | Where |
|---|---|
| Name, age band, language, voice on/off, plan type, milestones | Supabase tables `sahchari_profiles`, `sahchari_journey` (Row Level Security: each user sees only their own row) |
| Doctor names, check answers, visit kit, recordings, transcript, summary, plan, reminders, documents | **Only on the phone** (browser IndexedDB), per account. Not encrypted. |
| PIN | Hashed on the phone (PBKDF2). It is an app lock only, not encryption. |

Database script: `supabase/001_sahchari.sql` — **already applied to provoice on 18 Dec 2026.** Row Level Security was tested: a user sees and changes only her own rows; another user and signed-out visitors are refused.

## Real vs simulated

| Feature | Status |
|---|---|
| Google sign-in, email code, session kept, sign-out, expiry | Real (Supabase) |
| Phone code | Real code path; off until an SMS provider (e.g. Twilio) is set up |
| Recording at the visit: start, pause, resume, stop, timer, waveform, playback | Real (saved on the phone) |
| Voice note on the share card | Real |
| Share card picture and phone share sheet | Real; if there is no share sheet, the picture is saved (inside Claude, after a confirmation). If she declines or saving is not possible, the app says so |
| Speak button (speech to text) and spoken captions | Real. Inside the Claude artifact: Claude's own dictation and read-aloud. Elsewhere: the browser's built-in speech (best in Chrome/Edge) |
| Period / menopause rules | **Demo rules, not clinically reviewed** |
| Transcript of the doctor visit | **Simulated** (fictional example; no audio leaves the phone) |
| Quick check and visit summary | **Simulated** from the fictional transcript; every line editable |
| Reading a photo of a document | **Simulated** example values for her to correct |
| Reminders | Real while the app is open (pop-up + phone notification if allowed); none when the app is closed |
| Subscription (trial, monthly, yearly) | Test switch only; **no payments** |

## Known limits

- Health data on the phone is not encrypted, and is lost if browser data is cleared.
- Reminders do not fire when the app is closed (needs a native app or push service).
- Speech recognition in Hindi depends on the browser; Firefox has none.
- Some phones save recordings in a format whose length shows as unknown until played.
- Hindi wording is a draft and needs review by a native speaker.
- Inside the Claude artifact, the browser may block the microphone for recording; the app then says so and offers the no-recording questions.
- Email sign-in sends a link, not a 6-digit code, until the Supabase email template is changed to include the code.
- Sahchari shares the provoice Supabase project (free-plan limit of 2 projects), so it also shares provoice's Google sign-in screen name.

## Decisions still open [TBD]

- Subscription prices, trial length (14 days is a placeholder), auto-renewal.
- Real transcription: on-device or a service (needs consent wording and privacy review).
- Clinical review of the check rules and result wording.
- Testing the pad pictures with women.
- Whether to encrypt on-phone data.

## Deploy to Vercel (summary)

1. (Done) Database tables and security rules are in provoice.
2. In Supabase → Authentication → URL Configuration, add the Vercel address to **Redirect URLs**.
3. In Vercel, add the two `VITE_` settings above, then deploy.
