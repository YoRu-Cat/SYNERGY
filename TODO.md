# Synergy website — TODO

Tick items as they get done. Status on 28 Nov 2026: Phases 0–5 and 7 are built; Phase 6 is only missing the Figma side-by-side check. Frame codes in [brackets] match Figma page 2. See `ROADMAP.md` for phases and gates.

## Phase 0 — Setup
- [x] Code lives in this folder; the original kit moved to `kit/`
- [x] Scaffold Vite + React 18 + TypeScript
- [x] Install Tailwind, react-router-dom, framer-motion, lucide-react, @fontsource/outfit, @fontsource/inter
- [x] Copy `assets/art` and `assets/hands` into the app
- [x] Compress hand PNGs to WebP (keep the originals)
- [x] Set up folder structure: `components/`, `pages/`, `data/`, `context/`, `styles/`, `hooks/`
- [ ] (Optional) `git init`, no commits without asking

## Phase 1 — Foundations and components ⏸
- [x] `src/styles/tokens.css` light + dark variables (section 4 table)
- [x] Tailwind config mapped to CSS variables, radii, type scale, 4px spacing
- [x] Glass utilities: thin / card / overlay + gradient edge + solid fallback
- [x] Topo background + accent glow wrapper
- [x] ThemeContext (light / dark / system, localStorage)
- [x] A11yContext: settings state saved in localStorage (controls come in Phase 5)
- [x] Buttons: primary, secondary, ghost, danger, danger filled, disabled
- [x] Inputs: default, focus, error, valid, disabled, label + helper, password eye
- [x] Chips (default / selected / removable), status pills (icon + word), skill pills
- [x] Segmented control, toggle, dropdown chip, kbd, tooltip
- [x] Toast system (aria-live, Undo, close, 5s timer)
- [x] Progress bar, skeleton card
- [x] Avatar (initials, online dot, ring), avatar stack
- [x] Nav rail (5 items + Settings/Help, admin Moderate, active indicator, shortcut tooltips)
- [x] Top bar (title, Back, Ctrl K search, theme toggle, bell badge, avatar)
- [x] App shell layout (104px rail, 64px top bar, 12px gaps)
- [x] Cards: player, session (full + compact), listing (full + compact), art tile
- [x] Modal/dialog (scrim blur, Esc, focus trap, safe left / risky right)
- [x] `/kit` route showing everything in light + dark
- [x] ~~Gate 1~~ skipped: you asked for the whole site in one go

## Phase 2 — Loading + Home ⏸
### Loading screen [00a–00d]
- [x] Preloader that counts settled promises (fonts, SVGs, PNGs, first route chunk)
- [x] Clamp to at least 1.8s, at most 4s
- [x] Wordmark top-left (last "y" in accent)
- [x] Hands enter from the edges, drift along the diagonal, bob in opposite phase
- [x] At 100%: 200ms crossfade to dap + 3 pulse rings, hold 0.9s, fade to Home
- [x] Percentage (Outfit 52), 4 status lines, 360×4 bar, blurred halo behind text
- [x] Skip intro button bottom-right + Esc
- [x] First-visit flag in localStorage + `?intro=1` override
- [x] Reduce motion: static dap + bar only
- [x] Light: multiply blend; dark: invert + hue-rotate + screen
### Home page [00]
- [x] Fixed glass nav with scroll-to links, Log in, Get started
- [x] Hero: live pill, headline 84/88, CTAs, trust row
- [x] Hero composition: floating props, "Match found" card, Friday football mini card
- [x] Mouse parallax + floating props + terrain + scroll hint
- [x] Sports marquee (tilted −2°, pause on hover / reduce motion)
- [x] How it works: 3 step cards with mini UIs, dashed contour line, scroll reveal
- [x] Features bento (4 tiles)
- [x] Numbers band
- [x] Closing CTA with dap + pulse rings
- [x] Footer with team names + links
- [x] ~~Gate 2~~ skipped: you asked for the whole site in one go

## Phase 3 — Auth and onboarding
- [x] `/login` [01] glass card, fields, keep me logged in, forgot password, pills
- [x] `/login` wrong-password state [01b]
- [x] `/signup` [02] live password checklist, disabled until valid
- [x] `/signup` email-already-used state [02b]
- [x] `/onboarding/1` sports [03]
- [x] `/onboarding/2` skill + area [03b]
- [x] `/onboarding/3` availability [03c]
- [x] Step indicator, Back, Skip for now
- [x] Fake auth context + route guard for `/app/*` (+ admin account)
- [x] Coach-marks tour on first Home [04b]

## Phase 4 — App screens
### Mock data (`src/data`)
- [x] `me.ts` (Ali Raza + admin account)
- [x] `players.ts` (6 players)
- [x] `sessions.ts` (8 sessions, dates near 28 Nov)
- [x] `listings.ts` (8 listings, art tiles as photos)
- [x] `messages.ts`, `notifications.ts`, `users.ts` (admin table)
### 4a People
- [x] `/app` Home [04]: greeting, quick actions, Next up hero, 4 blocks with See all
- [x] `/app/players` [05] search + Sport / Skill / Distance / Availability filters + grid
- [x] Players loading skeletons [05b]
- [x] Players empty state with "Widen to 5 km" / "Clear all" [05c]
- [x] `/app/players/:id` profile [06]: Message, Invite to session
- [x] Report player dialog with reasons [06b]
- [x] `/app/messages` [07] two-pane chat, "About:" context, sent / read / not sent + Retry
- [x] Messages empty state [07b]
### 4b Sessions
- [x] `/app/sessions` [08] Upcoming / Mine / Hosting, filters, list/grid toggle
- [x] `/app/sessions/:id` [09] facts order, player row, live count bar
- [x] Join → "You're in" toast with Undo; Leave → Undo toast
- [x] Full state [09b]: disabled Full + tooltip, join waiting list, "You are 3rd…"
- [x] `/app/sessions/new` [10] sport, date/time (no past), place suggestions, limit ≥2, live preview
- [x] Clash warning with joined sessions
- [x] Cancel dialog [10b]
### 4c Market
- [x] `/app/market` [11] filters, listing grid, Sell gear
- [x] `/app/market/:id` [12] photos, price, condition, seller, `…` menu
- [x] Report listing dialog [12e]
- [x] Buy flow: delivery step (address required for seller delivers) [12b]
- [x] Buy flow: confirm [12c]
- [x] Buy flow: receipt with cancel-until time + Report a problem [12d]
- [x] `/app/sell` [13] photo upload (5 MB limit + "Resize and upload"), price hint, condition
- [x] Submitted / pending review state [13b]
### 4d Account, admin, global
- [x] `/app/profile` edit [14] (rail highlights nothing)
- [x] Unsaved changes dialog: Keep editing / Discard / Save [14b]
- [x] `/app/admin` [15] users table, status chips, bulk actions
- [x] Listings queue: Approve / Remove with reason [15b]
- [x] Delete user: type the name to confirm [15c]
- [x] Notifications dropdown with Accept / Decline [16]
- [x] `/app/settings` Appearance [18]: theme previews, reduce motion, performance, bg effects
- [x] `/app/help` [19]: search, 4 categories, article + "Was this helpful?", cheat sheet
- [x] Offline banner + dimmed cache + paused actions [20]
- [x] Page transitions (250ms fade/slide) + 2px card hover lift

## Phase 5 — Accessibility + shortcuts
- [x] `/app/settings/accessibility` [18a] page (also reachable before login)
- [x] Text size 100/125/150/200% via root variable; check that layouts reflow
- [x] Bold text
- [x] Colour-blind modes ×6 using `tokens.json` palettes, with preview + Undo toast
- [x] High contrast: black / white / yellow focus
- [x] Narration: speechSynthesis on focus/hover, caption bar [18d], speed 0.8/1/1.3, Ctrl stops
- [x] Haptics: vibrate patterns × strength, hidden if unsupported
- [x] Captions toggle on media/voice-note UI
- [x] Strong focus ring (3px, 2px offset)
- [x] Reduce motion (toggle + `prefers-reduced-motion`) applied everywhere
- [x] Reset to default
- [x] Remaining a11y frames [18b–18e]
- [x] Shortcuts: Ctrl K, Ctrl N, Ctrl 1–5, Ctrl ,, Ctrl Alt A, ?, Ctrl /, Esc
- [x] Command palette [17]: people / sessions / gear / actions, recents, "understood as" chips
- [x] Audit: aria-labels on icon buttons, dialog roles, live region, keyboard order

## Phase 6 — Polish and QA ⏸
- [ ] Side-by-side Figma check of every route, light (blocked: Figma MCP Starter-plan call limit)
- [ ] Side-by-side Figma check of every route, dark (blocked: Figma MCP call limit)
- [x] Responsive: 375 / 768 / 1280 / 1440 (rail turns into icons, then a bottom tab bar; search turns into an icon)
- [x] Contrast check of small grey text on glass (≥ 4.5:1)
- [x] Accessibility audit: axe-core (the engine behind Lighthouse) shows 0 violations on all pages, light + dark. Run real Lighthouse once to confirm the score
- [ ] Every clickable item in the Figma prototype is clickable here (needs the Figma check above)
- [x] No console errors
- [x] `npm run build` passes with no type errors
- [ ] **Gate 3: your final review**

## Phase 7 — Hand-off
- [x] `README.md`: run steps, route list, shortcuts
- [ ] Commit (waiting for your go-ahead)
- [ ] (Optional) Deploy a demo link for the presentation

## Stretch
- [ ] Three.js wireframe hands for the dap (PNG fallback kept)
