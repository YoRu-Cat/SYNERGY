# Synergy — frontend website build brief (for Claude Code)

You are building the **frontend only** of Synergy as a real, clickable website, matching our final Figma design. No backend, no database, no real auth: everything runs on mock data in the browser. It must look exactly as polished as the Figma, work with keyboard and screen readers, and run with one command.

Read this whole file before writing code. Then follow "Build order" at the end.

> House rule: **never `git commit` or `git push` without asking me first.**

---

## 1. What Synergy is

A desktop-first web app for people in Lahore to:
- **Find players** near them by sport and skill level, and message them.
- **Join or create sessions** (games) with live spot counts and waiting lists.
- **Buy and sell used sports gear** with people nearby, with reporting for bad listings.
- **Admins** moderate listings and users.

University HCI project (FAST NUCES Lahore). Team: Kasim Zeeshan Alvi, Muhammad Hadi, Muhammad Hamdan, Muhammad Ahmed.

## 2. Source of truth

- **Figma file (final, v2):** https://www.figma.com/design/c2ziu3HcNQnIaW18hY0LUs/Synergy-v2---Final-Design
  - Page **2 · Hi-fi Designs** has every screen. Build from these sections:
    - `HIFI · Start — Loading (dap) and public Home page` (00a–00d loading, 00 home)
    - `HIFI · Alt 1 — Rail & Cards (Light, default)` (01–20, the whole app)
    - `HIFI · Alt 1 — Dark mode` (same screens in dark)
    - `HIFI · Accessibility — for users with disabilities` (18a–18e)
  - Ignore `Alt 2 — Dock & Stage`, `Lo-fi → Hi-fi progression` and `v2 — What changed` (they are for the report, not the site).
  - Page **3 · Design System & Nav Map** has the components, tokens, art and the navigation map.
- **Clickable prototype** (shows every link and transition; flow "0 · Start here" plays the loading dap): https://www.figma.com/proto/c2ziu3HcNQnIaW18hY0LUs/Synergy-v2---Final-Design?node-id=2023-37870&starting-point-node-id=2023%3A37870&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=1
- If you have the Figma MCP connected, use it to read frames (`get_design_context`, `get_screenshot`) for exact spacing. If not, follow this brief; it has the tokens and layouts.
- **Kit folder next to this file** (`6 Website kit/`):
  - `tokens.json` — colours (light + dark), glass recipes, radii, colour-blind palettes.
  - `assets/art/light/*.svg` and `assets/art/dark/*.svg` — the wireframe 3D sports props (football, cricket ball, shuttlecock, racket, dumbbell), the wireframe terrain and the topographic line backgrounds. Use these files as they are; do not redraw them.
  - `assets/hands/` — the three hand images for the loading screen, already exported from Figma (1536×1024 PNG, white background, lines already toned to the matte slate blue): `hand-left.png` (forearm rising from the lower left), `hand-right.png` (forearm coming down from the upper right, palm side) and `dap.png` (the two hands clasped). See 6.1.

## 3. Stack

- **Vite + React 18 + TypeScript**, **React Router**, **Tailwind CSS** (with the tokens below as CSS variables), **Framer Motion** for motion, **lucide-react** for icons (our icons are Lucide-style, 1.75px stroke, rounded joins).
- Fonts: **Outfit** (display, 600) and **Inter** (UI, 400/500/600) via `@fontsource`.
- State: React context + `localStorage` (theme, accessibility settings, a "first visit" flag). Mock data in `src/data/*.ts`.
- No UI kit (no MUI/shadcn look). Build our own components so it matches Figma.
- `npm run dev` runs it, `npm run build` passes with no type errors.

## 4. Design tokens

Put these in `src/styles/tokens.css` as CSS variables on `:root` (light) and `[data-theme="dark"]`.

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#F2F1EE` | `#1B1D21` |
| `--surface` | `#FAF9F7` | `#25282D` |
| `--raised` | `#FAF9F7` | `#202327` |
| `--tile` | `#ECEAE6` | `#2A2D33` |
| `--ink` (text 1) | `#2E3138` | `#E7E5E0` |
| `--ink-2` (secondary) | `#50555D` | `#A9ADB3` |
| `--ink-3` (hints, captions) | `#60646D` | `#92969C` |
| `--accent` (fills) | `#5B6FA8` | `#8494C8` |
| `--accent-text` (blue text, links) | `#516398` | `#8494C8` |
| `--on-accent` | `#FAF9F7` | `#1B1D21` |
| `--danger` | `#A04B44` | `#CE817B` |
| `--warning` | `#7B602E` | `#CDB074` |
| `--success` | `#496D51` | `#86A88F` |
| `--line` | `#DCD9D3` | `#34373D` |
| `--scrim` | `rgba(46,49,56,.28)` | `rgba(0,0,0,.5)` |

- **Matte, not sharp.** People found the first palette (pure white, near-black, electric blue, neon glows) overwhelming, so the whole design is now matte:
  - no pure `#FFFFFF` or `#000000` anywhere
  - accent glows at most 4–6% opacity, never a neon halo
  - topographic lines and the wireframe terrain at about 60% of their file opacity
  - soft, low shadows
  - in dark mode, text on the accent is dark (`--on-accent`), not white
  - every piece of text is at least 4.6 : 1 contrast on `--bg`, `--surface` and `--tile` in both themes (WCAG AA). Blue text and links use `--accent-text`, not `--accent`
- **Colour rule 6 : 3 : 1.** 60% soft off-white or bg surfaces, 30% soft charcoal ink (text, lines, wireframes), 10% muted slate-blue accent. Accent is only for the **one** primary action on a screen, focus rings and active nav. Never two blue primary buttons on one screen.
- **Liquid glass**, 3 levels (see `tokens.json`):
  - thin (top bar, chips, inputs)
  - card (cards, rail, panels)
  - overlay (modals, menus, toasts)

  Each level is a translucent off-white fill + `backdrop-filter: blur()` + a 1px gradient edge + a soft shadow. Provide a solid fallback when "Performance mode" is on or `backdrop-filter` is unsupported.
- **Radii:** buttons and inputs 12, cards 20, panels 24, modals 28, chips and pills fully round.
- **Type scale:**
  - Hero 44/52, Display 32/40, H1 24/32, H2 18/26: Outfit 600.
  - Body 14/22, Label 13/18 (Inter 500), Caption 12/16: Inter.
  - Minimum text size 12px.
- **4px grid.** App frame: a 104px rail on the left, a 64px glass top bar, content starting at 116px from the left edge, 12px gaps around the rail and the top bar.
- **Backgrounds:** every screen sits on `topo-screen.svg` (topographic contour lines) with one very faint accent glow (a blurred ellipse at about 4% opacity). Auth and home hero use `topo-hero.svg` and `wireframe-terrain.svg`.
- **Status always = icon + word**, never colour alone (Open, Almost full, Full, Pending, Sold, Suspended, Approved, Reported, Draft, Online).

## 5. Layout and components

Build these first in `src/components/`, matching page 3 of Figma:
- **Buttons:** Primary, Secondary, Ghost, Danger, Danger filled, Disabled. Height 44, radius 12; Primary is a flat matte fill with no glow.
- **Inputs:** Default, Focus (accent ring, no glow), Error (danger text under the field, specific message), Valid, Disabled. Label above, helper below.
- **Chips** (default / selected / removable), **pills** (status, skill), **segmented control**, **toggle**, **dropdown chip**, **kbd** key cap, **tooltip**, **toast** (with Undo + close), **progress bar**, **skeleton card**, **avatar** (initials, online dot, ring), **avatar stack**.
- **Nav rail** (Home, Players, Sessions, Market, Messages; Settings and Help at the bottom; admin variant adds Moderate). The active item gets an accent tint, an accent icon and a left indicator bar.
- **Top bar** (title, optional Back, search field showing `Ctrl K`, theme toggle sun/moon, bell with a badge, avatar). Glass level 1.
- **Cards:** player card, session card (full + compact), listing card (full + compact), art tile (a sport's wireframe prop in a rounded tile).
- **Modal / dialog** (overlay glass, scrim with a slight blur, Esc closes, focus trapped, safe action on the left and risky action on the right).

## 6. Pages and routes

Use real routes so the back button works. The codes in brackets are the Figma frame codes; open the matching frame for the exact layout and copy.

### 6.1 `/` (first visit) — Loading screen with the dap [00a–00d]
The signature moment. It must feel smooth and premium.

- **Background:** `topo-hero.svg` on `--bg` at reduced opacity, a very faint accent glow (about 5%) in the middle.
- **Top left:** the **Synergy** wordmark (Outfit 700; the last letter "y" is accent).
- **Hands:**
  - Left hand: `hand-left.png`, a forearm rising from the **lower left**, open hand.
  - Right hand: `hand-right.png`, a forearm coming down from the **upper right**, palm side.
  - Both start off to the sides with their forearms running off the screen edges, so they never look like floating cut-out hands.
  - While loading they drift toward each other along the diagonal and **bob gently** (opposite phases, about 6–10px, slow sine, never jittery).
- **The dap:** when progress hits **100%**, the hands meet. Crossfade them (about 200ms) into `dap.png`, the two hands clasped. At the same moment a pulse ripples out: 3 accent rings expanding and fading. Hold for about 0.9s, then fade into the Home page.
- **Progress:**
  - Centre, under the clasp: a big percentage (Outfit 52), a status line, and a 360×4 progress bar.
  - Status lines: "Warming up…" → "Finding players near you…" → "Loading sessions this week…" → "Ready. Let's play."
  - Progress must reflect **real loading**: preload the fonts, the art SVGs, the three hand PNGs and the first route's code, using a small loader that counts settled promises. Clamp to a minimum of about 1.8s total so it doesn't flash, and cap at about 4s.
  - Put a soft blurred halo behind the text so it stays readable over the forearm lines.
- **Skip intro:** a ghost button at the **bottom right**, always visible, also Esc.
- **When it shows:** first visit only (a `localStorage` flag). Later visits go straight to Home. Add `?intro=1` to force it.
- **Reduce motion** (OS setting or our toggle): no movement. Show the dap image and the progress bar only.
- **Images:** the PNGs have white backgrounds. In light theme use `mix-blend-mode: multiply`. In dark theme use `filter: invert(1) hue-rotate(180deg)` with `mix-blend-mode: screen` so the lines glow on black.
- **Optional, only if everything else is done:** replace the PNGs with a Three.js scene (two hand models rendered as a wireframe grid, posed and animated into the clasp). Keep the PNGs as the fallback.

### 6.2 `/` (Home page, public) [00]
A scrolling marketing page. It should look like a top agency built it, not like a template.

- **Fixed glass top nav,** inset 16px: wordmark · How it works · Features · Accessibility (these scroll to sections) · Log in (ghost) · Get started (primary).
- **Hero** (full viewport):
  - Headline "Find your game. / Find your people." Outfit 84/88, letter-spacing −2%, "people." in accent.
  - A sub line.
  - "Get started — it's free" (primary → `/signup`) and "I have an account" (secondary → `/login`).
  - A trust row with checks: Free for players · No ads · Built for Lahore.
  - On the right, a floating composition: wireframe football, shuttlecock, racket and cricket ball, a glass "Match found" card (Hamza Naveed · Football · Intermediate · 1.2 km, Say hi / Later), and a "Friday football · 6 PM · 7/10 joined · 3 spots left" mini card.
  - Subtle parallax on mouse move, and the props float slowly. Wireframe terrain at the bottom, plus a scroll hint.
- **Sports marquee:** a dark ink band tilted −2°, scrolling slowly: FOOTBALL · CRICKET · BADMINTON · PADEL · TENNIS · GYM · RUNNING. Alternate filled and outlined words, with accent dots between them. Pause on hover and with reduce motion.
- **How it works:** "From 'anyone up for a game?' to kick-off in three steps."
  - Three glass step cards with big outlined numbers 01 / 02 / 03, each with a mini UI:
    - sport chips + a skill segmented control
    - two player rows with distances
    - a session row with a progress bar and "You're in"
  - A dashed accent contour line connects them.
  - Cards reveal on scroll.
- **Features bento:** "Everything your game needs. Nothing it doesn't." Four tiles:
  - **Players near you:** concentric contour rings with avatars placed by distance.
  - **Sessions that fill up:** a compact session card.
  - **Trade gear you trust:** two tilted compact listing cards.
  - **Built for everyone:** Aa at three sizes, colour-blind palette dots, a narration bubble, a haptic buzz pattern.
- **Numbers band** (dark ink panel, topo lines at 18%): **4 taps** to join a game · **200%** text size plus narration and colour-blind modes · **0 ads**.
- **Closing CTA:** a tinted panel with the dap image (clasp in the middle, forearms running off the panel corners), pulse rings, "Your next teammate is closer than you think." and a Get started button.
- **Footer:** wordmark, the student-project line with the team names, and links (Log in, Create account, Help centre, Accessibility).

### 6.3 Auth and onboarding
- `/login` [01, 01b]:
  - A centred 420px glass card over terrain and floating props.
  - Email and password fields (show/hide eye), "Keep me logged in", "Forgot password?" and a Log in button; "New to Synergy? Create account".
  - Wrong password state shows a specific inline error (01b).
  - Top-left "← Home page" pill, top-right "Accessibility" pill (opens accessibility settings, which work before login).
  - Enter submits and Tab follows the visual order.
- `/signup` [02, 02b]: Create account stays disabled until the password rules are met, with a live checklist. 02b is the "email already used" state.
- `/onboarding/1-3` [03, 03b, 03c]: pick sports → pick skill level (Beginner / Intermediate / Advanced) and area → availability. A step indicator "Step 1 of 3", Back, Skip for now. Finish goes to the first-run coach-marks tour on Home [04b].

### 6.4 App (behind a fake login; any email and password works)
- `/app` Home [04]:
  - Greeting, a one-line context, quick actions (Find players secondary, **Create session** primary).
  - A hero "Next up" session card with the wireframe football.
  - Your next sessions (3), New gear nearby (4), Players near you (4), Unread messages.
  - At most 4 items per block, plus "See all".
- `/app/players` Find players [05, 05b loading skeletons, 05c empty state]:
  - Search, dropdown filters (Sport, Skill: Beginner / Intermediate / Advanced, Distance, Availability), a grid of player cards.
  - Empty state offers "Widen to 5 km" and "Clear all".
- `/app/players/:id` Player profile [06] with Message, Invite to session, and **Report player** [06b dialog with reasons].
- `/app/messages` [07, 07b empty]: two-pane chat. Message states sent / read / not sent with Retry. Chats show what they're about ("About: Friday football").
- `/app/sessions` [08]: segmented Upcoming / Mine / Hosting, filters, list/grid toggle, Create session (primary).
- `/app/sessions/:id` [09 joined, 09b full]:
  - Facts in real order: when, where, who, cost. A player row with open slots and a live count bar.
  - Join → "You're in" toast with **Undo** (5s).
  - Leave is secondary **and also gets an Undo toast**.
  - Full shows a disabled "Full" button with a tooltip plus "Join waiting list". After joining the list, show "You are 3rd on the waiting list".
- `/app/sessions/new` Create session [10, 10b cancel dialog]:
  - Sport, date and time (past dates disabled), place suggestions, player limit (minimum 2), a live preview on the right.
  - Warn when the time clashes with a session the user already joined.
- `/app/market` Marketplace [11]: filters, grid of listing cards, "Sell gear" primary.
- `/app/market/:id` Listing detail [12]: photos, price, condition, seller, a `…` menu with **Report listing** [12e dialog].
- **Buy flow:** dialog steps [12b] delivery (choosing "Seller delivers" requires an address), [12c] confirm, [12d] receipt with "Cancel purchase · free until 10:14 PM · Report a problem".
- `/app/sell` [13, 13b]:
  - Photo upload (reject over 5 MB with "Resize and upload"), title, price with a hint ("Similar footballs sell for Rs 3,000 – 5,000"), condition.
  - Submit for review → pending state showing the expected wait.
- `/app/profile` My profile edit [14, 14b unsaved-changes dialog: Keep editing / Discard / Save]. The rail highlights nothing here.
- `/app/admin` Admin moderation [15, 15b listings queue, 15c delete user]:
  - Users table with status filter chips and bulk actions, an "Approve / Remove with reason" queue.
  - Delete requires typing the name.
- **Notifications dropdown** [16] from the bell: invites with Accept / Decline.
- **Command palette** [17], `Ctrl K`: search people, sessions, gear and actions, with recent items and "understood as" chips.
- `/app/settings` Appearance [18]:
  - Theme Light / Dark / Match system with live previews, Reduce motion, Performance mode, Background effects.
  - The Text size row links to Accessibility.
- `/app/settings/accessibility` [18a] — see section 7.
- `/app/help` Help centre [19]: search, 4 categories, a numbered how-to article with "Was this helpful?", and the keyboard cheat sheet (`?` or `Ctrl /`).
- **Offline** [20]: when `navigator.onLine` is false, show the warning banner ("You're offline. We'll retry when you're back." + Retry now). Cached content is dimmed and joining and messaging are paused.

### 6.5 Global behaviour
- **Theme toggle** in the top bar on every screen and in Settings, saved in `localStorage`. Dark mode uses exactly the same layouts.
- **Shortcuts:**
  - `Ctrl K` palette, `Ctrl N` new session/listing, `Ctrl 1–5` rail sections, `Ctrl ,` settings, `Ctrl Alt A` accessibility, `?` cheat sheet, `Esc` closes.
  - Show the shortcut in tooltips on rail items and buttons.
- **Motion:** page transitions are a 250ms fade/slide; cards lift 2px on hover. Everything respects reduce motion.

## 7. Accessibility — must actually work, not just look

The teacher required this, so every toggle on 18a must change the app for real. Store the settings in context and `localStorage`; they work before login too.

| Setting | What it must do |
| --- | --- |
| Text size 100 / 125 / 150 / 200% | Scale the root font size through a CSS variable. Layouts must reflow (cards stack to one column) with no clipped text. Rail and top bar labels scale too. |
| Bold text | Bump body weights to 600 |
| Colour-blind mode (Off, Red-weak, Green-weak, Blue-weak, Greyscale, High contrast) | Swap the status/accent CSS variables to the palettes in `tokens.json`. High contrast = black / white / yellow focus. Show a short preview and an Undo toast after changing. |
| Screen narration | Use the Web Speech API (`speechSynthesis`) to speak the accessible name and role of whatever gets focus or hover ("Create session, button. Starts a new game."). Show the caption bar at the bottom like 18d. Speed Slow / Normal / Fast = rate 0.8 / 1 / 1.3. Ctrl stops speech. |
| Haptic feedback + strength | `navigator.vibrate` when supported: success `[20,40,20]`, error `[200]`, scaled by strength. Hide the option when vibration isn't supported. |
| Captions | Captions on any media or voice-note UI (toggle visible state). |
| Strong focus ring | 3px accent outline with a 2px offset on `:focus-visible` everywhere. |
| Reduce motion | Turn off parallax, marquee, floating and the loading animation. Also follows `prefers-reduced-motion`. |
| Reset to default | One button resets everything. |

Also, everywhere:
- Semantic HTML.
- Every icon button has an `aria-label`.
- Dialogs use `role="dialog"`, `aria-modal` and trap focus.
- Toasts go in an `aria-live="polite"` region.
- Contrast is at least 4.5:1 for text (check small grey text on glass).
- Everything is reachable by keyboard in visual order.
- Lighthouse Accessibility ≥ 95 on Home, Login, Find players and Session detail.

## 8. Mock data (`src/data`)

- **Me:** Ali Raza (AR), Intermediate, Football + Badminton, Model Town, Lahore. A second admin account.
- **Players:**
  - Hamza Naveed (HN) 1.2 km Johar Town, Intermediate, Football/Badminton, online
  - Sara Butt (SB) 2.0 km Model Town, Intermediate, Football/Padel
  - Usman Farooq (UF) 0.8 km FAST campus, Advanced, Football/Cricket, online
  - Zoya Khan (ZK) 3.4 km DHA Phase 5, Beginner, Football/Gym
  - Bilal Ahmed (BA) 2.7 km Gulberg III, Intermediate, Football, online
  - Ayesha Tariq (AT) 4.1 km Garden Town, Intermediate, Football/Basketball
- **Sessions:**
  - Friday football (Fri 28 Nov, 6–8 PM, Model Town ground Block C, host Bilal Ahmed, Rs 300 each, 7/10)
  - Badminton doubles (Sat 29 Nov 7:30 AM, 8/10, Almost full)
  - Net practice (Sun 30 Nov 4 PM, 5/12)
  - Padel 2v2 (Tue 2 Dec 8 PM, 4/4 Full)
  - Evening doubles (Johar Town courts)
  - Basketball 3v3, Leg day partner, Padel social
- **Listings:**
  - Yonex Astrox 88D racket Rs 6,500 Like new 1.1 km Sara Butt
  - Adidas match football (size 5) Rs 4,200
  - Head Delta padel racket Rs 14,000
  - CA cricket balls (pack of 6)
  - Nivia futsal ball
  - Molten basketball size 7
  - Dumbbells 2 × 10 kg
  - Yonex shuttles (tube of 12)
- Use the art tiles (wireframe props) as listing photos.
- All money in **Rs**, all places are real Lahore areas, dates near "now".

## 9. Responsive

Desktop first (1280–1440). At ≤1024px the rail collapses to icons. At ≤768px the rail becomes a bottom tab bar, the top bar search becomes an icon, and grids drop to 1–2 columns. Test 375, 768, 1280 and 1440.

## 10. Build order

1. Scaffold (Vite, TS, Tailwind, Router, Framer Motion, fonts), tokens.css, theme and accessibility contexts.
2. Components from section 5, plus a `/kit` route that shows all of them in light and dark (like Figma page 3). **Stop and show me screenshots.**
3. Loading screen (6.1) and Home page (6.2). **Stop and show me** (a screen recording or GIF of the dap if you can).
4. Auth and onboarding, then the app screens in this order: Home → Find players → Profile → Sessions → Session detail → Create session → Market → Listing + buy flow → Sell → Messages → Profile edit → Admin → Settings → Accessibility → Help → Offline.
5. Make every accessibility setting real (section 7), then the shortcuts and the command palette.
6. Polish pass: compare each route side by side with its Figma frame and fix spacing, type and colour. Run Lighthouse and fix issues. `npm run build` must pass.
7. Write a short `README.md` (how to run, the route list, the shortcuts). Ask me before any commit or push.

## 11. Done means

- Every Figma frame listed above has a working route or state, and every button that is clickable in the Figma prototype is clickable here.
- Light and dark both look right. The loading dap plays smoothly on first visit and respects reduce motion.
- All accessibility settings visibly change the app.
- No console errors. Build passes. Lighthouse Accessibility ≥ 95.
