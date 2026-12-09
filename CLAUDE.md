# Tell Mary a story

A tiny mobile-first website where friends and family submit a story, memory, or message for Mary's 40th birthday. Mary will text the link to people she knows and loves.

## Principles

- Phone first. Most people will open this from a text message on an iPhone (Safari) or Android (Chrome). Design for a 390px wide screen first, then make sure it still looks fine on desktop.
- Extremely simple. Warm, calm, personal. Big tap targets, plain language, minimal text, no jargon. Many users are not very tech comfortable.
- No login, no phone number, no email. One "Who's this from?" name box sits above Send (required, remembered on the phone) so Mary knows who each story is from. The name goes into the file name.
- Three ways to share: voice memo, video, typed text (with live speech-to-text as an option). One idea card (`components/IdeaCard.tsx`) appears on home, every sharing screen and the thank-you screen, always with Show Next, Use this and an X. Ideas are reshuffled on every visit. A chosen idea travels in the address (?idea=N). A slow shape ticker runs edge to edge under the header.
- Stack: Next.js (App Router) with TypeScript, deployed on Vercel. Keep dependencies minimal.
- Storage: files must upload directly from the phone to storage (not through a serverless function body), because videos can be large.
- Never use em dashes in any user-facing copy.
- Test every flow for iOS Safari quirks: audio recording formats, permission prompts, and large file uploads.

## Build plan

1. Scaffold and design the screens (fake submit handlers).
2. Say it: real MediaRecorder voice recorder (mime detection, wake lock, permission and in-app browser fallbacks, leave warning).
3. Show it: native `<input type="file" accept="video/*">`, preview, size in plain language, up to 500MB+.
4. Write it: textarea plus live Web Speech API dictation with auto-restart.
5. Real storage: Vercel Blob client uploads via a token route, progress bar, retry, content-type and size limits, honeypot/rate limit, `saveSubmission` interface. File names like `2026-12-05T19-02-11_a8f3.m4a`.
6. Private password-protected page at an obscure route listing submissions, then deploy to Vercel.
7. Optional: Dropbox as storage (app folder scope, refresh token, temporary upload links / upload sessions).

## Final checklist before texting the link

- Test on an iPhone in Safari and an Android phone in Chrome.
- Test opening the link from inside iMessage, WhatsApp, and Instagram.
- Test a long video upload on cellular.
- Submit one of each type and confirm it shows up on the private page.
- Send the link to one patient friend first and watch them use it.

## Code notes

- Plain CSS in `app/globals.css` (CSS variables at the top). No CSS framework.
- Shared UI in `components/`.
- Link preview image is `app/opengraph-image.png`; icons are `app/icon.svg` and `app/apple-icon.png`.
- Thank-you screen plays shape confetti once and offers the next idea. The calming note (`components/CalmNote.tsx`) shows only until the first story is sent on that phone. The home story count comes from `/api/count` (files in the Dropbox folder, cached 5 minutes) and hides when there are none.
