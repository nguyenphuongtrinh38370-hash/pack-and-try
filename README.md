# Pack & Try — HackTheFashion Global'26 (Try-On Commerce track)

A traveller picks a trip (Nordic winter / Maldives beach), builds a capsule wardrobe, and
tries garments on her own photo via the Clothsy AI try-on API. Zero-dependency Node server
+ static page; the Clothsy key stays server-side, never in the browser.

## API (verified against official docs, Dec 5 2026)
- Base `https://api.clothsyai.fabricvton.com/api/v1`, `Authorization: Bearer <key>`
- `POST /tryons` {person:{url}, garment:{url,title}, consent:true} → poll `GET /tryons/{id}`
  until `success`/`failed` (most < 30s; server polls up to 90s). 1 credit per finished
  try-on; failures refunded automatically. Images JPEG/PNG ≤ 4 MB.
- Demo mode (no key): the flow runs end-to-end and returns the garment photo **labelled
  as a demo, never a fake try-on result**.

## Run / test
```
node server.js                       # http://localhost:8788 (demo mode)
CLOTHSY_API_KEY=xxx node server.js  # live mode
node test.js                         # 7 assertions, demo mode, no Clothsy calls
```

## What Leona must do (browser steps, in order)
1. **API key (100 free try-ons):** fill the form on the Devpost page —
   https://docs.google.com/forms/d/e/1FAIpQLSdDM9Qg_9tvsc5VRdMZdfdUxwH2RKFJoybw0LF7xrP7V7DFWw/viewform
   — the key arrives by email within 24h. (No account needed; never put the key in a repo.)
2. Set `CLOTHSY_API_KEY` on the deploy host, run one live try-on with her own photo,
   screenshot the result.
3. Record a 1–3 min public YouTube demo video (show the app running + explain the API use).
4. Push to a repo, submit on Devpost (registration Dec 1–31; **submission Dec 8 09:00 UTC –
   Dec 31 23:45 UTC = Jan 1 07:45 Beijing**). Prizes $5,000 / $3,000 / $2,000.
5. Consent rule: only adults, only your own photo (or with permission), no minors — the
   app enforces the consent checkbox; do not demo with anyone else's photo.

## Status
Framework + demo mode verified (7/7). Live try-on path is written from the official docs
but **not yet run** — it needs the key from step 1.

## Dec 22 evening re-verification (2026-12-22 19:13)
- Clothsy key **still not arrived**: Gmail checked 19:13 (inbox + spam) — no
  mail from Clothsy. The 24h estimate (~14:20 today) has passed; the Devpost
  page's 96h window runs to ~Dec 25 14:20.
- `node test.js` re-run: ALL TESTS PASSED (7 assertions).
- Public repo pushed: https://github.com/nguyenphuongtrinh38370-hash/pack-and-try
  (MIT). Still blocked on the key for live try-ons, screenshots, video.

## Dec 21 evening re-verification (2026-12-21 19:14–19:23)
- Devpost rules page + Clothsy API docs re-read live: prizes $5,000/$3,000/$2,000
  (rules prevail over the main page's $2,500/$2,000/$500); submission closes
  Dec 31 23:45 UTC = Jan 1 07:45 Beijing; API key promised within 96h on the
  Devpost page (the form confirmation said 24h).
- **Key not arrived:** Gmail checked Dec 21 19:14, no Clothsy mail. Check again Dec 22.
- `node test.js` re-run Dec 21: ALL TESTS PASSED (7 assertions).
- A duplicate scaffold built this evening (Capsule Try-On) was consolidated into
  this dir — its submit checklist + video script were merged here — and removed,
  so this stays the single canonical build. Its one idea worth keeping for later:
  uploading the person photo via `POST /images` instead of requiring a public
  URL (nicer UX; same API).
- Full checklist: SUBMIT-CHECKLIST.md. Video script: demo-video-script.md.
- Still unverified: prize payout to a mainland China bank account (not stated
  in the rules); judges' email for a private repo (read off the submit form).
