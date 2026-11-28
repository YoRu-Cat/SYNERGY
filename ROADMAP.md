# Synergy website — Roadmap

Based on `SYNERGY_WEBSITE_BUILD.md`. Frontend only: Vite + React 18 + TS + Tailwind + Router + Framer Motion, mock data, no backend.
**Status (28 Nov 2026):** the whole site is built and runs from this folder (`npm run dev`). The original kit is in `kit/`. What's left: compare each screen with Figma side by side (blocked by the Figma MCP call limit), run Lighthouse once to confirm, and commit when you say so. See `TODO.md`.

There are 3 review gates where the build stops for your sign-off: after Phase 1, Phase 2 and Phase 6.

---

## Phase 0 — Setup and decisions
**Goal:** an empty app that runs, plus the decisions that affect everything after.

- Choose where the code lives. **Recommendation:** a new folder `7 Website/` next to this kit, or a folder outside OneDrive. OneDrive syncing `node_modules` is slow and causes file lock errors.
- Scaffold Vite + React + TS, install Tailwind, Router, Framer Motion, lucide-react, @fontsource (Outfit, Inter).
- Copy `assets/` into `public/` or `src/assets/`.
- Compress the 3 hand PNGs (1.2–1.5 MB each, about 4 MB total) to WebP/AVIF at the size they display. The loading screen has to load them first, so their size decides how fast it feels.
- Optional: `git init` locally (house rule: no commit/push without asking).

**Done when:** `npm run dev` shows a blank page with Outfit and Inter loaded.

## Phase 1 — Foundations and component kit  ⏸ GATE 1
**Goal:** every building block exists and looks like Figma page 3 in light and dark.

- `tokens.css` (light + `[data-theme="dark"]`), Tailwind wired to the CSS variables, 3 glass levels with solid fallback.
- Theme context and accessibility settings context, both saved in `localStorage` (the settings controls themselves come in Phase 5).
- All section 5 components, the app shell (rail + top bar + topo background), and the modal with focus trap.
- `/kit` route showing everything in both themes.

**Done when:** you have approved the `/kit` screenshots in light and dark.

## Phase 2 — Signature moments: Loading dap + public Home  ⏸ GATE 2
**Goal:** the two screens that make the first impression.

- Loading screen: real preloader (fonts, SVGs, PNGs, first route chunk), 1.8 s minimum and 4 s maximum, hands drift and bob, crossfade to the dap, pulse rings, Skip/Esc, first visit only, `?intro=1`, reduce-motion version, blend modes for light and dark.
- Home marketing page: glass nav, hero with parallax props, marquee, How it works, features bento, numbers band, closing CTA, footer.

**Done when:** you have approved a GIF of the dap and screenshots of Home.

## Phase 3 — Auth and onboarding
**Goal:** a user can get from Home into the app.

- `/login` (+ wrong-password state), `/signup` (live password checklist, email-taken state), `/onboarding/1-3`, fake auth guard on `/app/*`.

**Done when:** Home → Sign up → Onboarding → `/app` works with any credentials.

## Phase 4 — App screens
**Goal:** every Figma frame from 04 to 20 has a working route or state.
Build in this order (from the brief): Mock data → Home → Players → Player profile → Sessions → Session detail → Create session → Market → Listing + buy flow → Sell → Messages → Profile edit → Admin → Notifications → Settings → Help → Offline.

Milestones inside this phase:
1. **4a People:** Home, Find players, Player profile, Messages
2. **4b Sessions:** list, detail (join/leave/undo/waiting list), create
3. **4c Market:** list, listing detail, buy flow, sell
4. **4d Account and admin:** profile edit, admin moderation, notifications, settings, help, offline

**Done when:** every frame code in the brief maps to a route or state you can reach by clicking.

## Phase 5 — Accessibility that actually works, plus shortcuts
**Goal:** every toggle on 18a visibly changes the app. The teacher marks this.

- Text size 100–200% with layouts that reflow, bold text, 6 colour-blind modes, narration via `speechSynthesis` with a caption bar, haptics, captions, strong focus ring, reduce motion, reset.
- Global shortcuts and the Ctrl K command palette.

**Done when:** every setting is checked by hand in both themes and works before login.

## Phase 6 — Polish and QA  ⏸ GATE 3
**Goal:** matches Figma and passes the brief's checks.

- Compare every route side by side with its Figma frame (via Figma MCP if connected).
- Responsive at 375 / 768 / 1280 / 1440 (rail turns into icons, then a bottom tab bar).
- Lighthouse Accessibility ≥ 95 on Home, Login, Find players, Session detail.
- No console errors, `npm run build` clean.

## Phase 7 — Hand-off
- `README.md` (how to run, routes, shortcuts).
- Ask before any commit or push. Optional: deploy a demo link (Netlify/Vercel) for the presentation.

## Stretch (only after everything else is done)
- Three.js wireframe hands for the dap, with the PNGs kept as fallback.

---

## Risks to watch
| Risk | What to do |
| --- | --- |
| Glass `backdrop-filter` is slow on many layers | Use performance mode with a solid fallback, and blur only the 3 glass levels |
| Text at 200% clips in cards and the rail | Use rem everywhere from day one, and test 200% at every gate |
| Loading screen feels slow on the first visit | Compress the hand images, and preload only what the first screen needs |
| Scope is large (about 40 frames and states) | Hold the gates; build the main flows before edge states |
| Grey text on glass fails 4.5:1 contrast | Check `--ink-3` on glass early; use it only for disabled text |
