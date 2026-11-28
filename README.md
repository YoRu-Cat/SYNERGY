# Synergy — website

The frontend for Synergy, our HCI project (FAST NUCES Lahore). It's a clickable website built from the final Figma design. There's no backend: all data is mock data in the browser.

Team: Kasim Zeeshan Alvi, Muhammad Hadi, Muhammad Hamdan, Muhammad Ahmed.

**Live site:** https://yoru-cat.github.io/SYNERGY/. Every push to `main` deploys there through `.github/workflows/deploy.yml`.

## Run it

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

The npm scripts call `node node_modules/...` directly, not `vite` or `tsc`. The project folder path contains `&` ("Notes & Books"), and that breaks npm's Windows command wrappers.

## Demo tips

- **Log in:** any email and password works. An email starting with `admin` gets the admin account (Moderate tab). The password `wrong` shows the wrong-password error.
- **Sign up:** `taken@example.com` shows the "email already used" state.
- **Loading dap:** plays on your first visit, with a dap-up sound when the hands meet (tap "Tap for sound" the first time; browsers block sound until you click). Replay it from the Home footer, Settings, Ctrl K → "Replay intro", or `?intro=1`. Sound can be turned off in Accessibility → Sound effects.
- **Offline state:** Settings → Simulate offline, or add `?offline=1` to any app address.
- **Accessibility:** works before login at `/accessibility` (or Ctrl Alt A).
- **Component kit:** `/kit` shows every component in light and dark.

## Routes

| Route | Screen (Figma frame) |
| --- | --- |
| `/` | Loading dap on first visit (00a–00d), then the public Home page (00) |
| `/login` | Log in (01, 01b wrong password) |
| `/signup` | Create account (02, 02b email taken) |
| `/onboarding/1`–`3` | Sports → skill + area → availability (03, 03b, 03c) |
| `/accessibility` | Accessibility settings before login |
| `/app` | Home (04), first-run coach marks (04b) |
| `/app/players` | Find players (05, 05b skeletons, 05c empty) |
| `/app/players/:id` | Player profile (06), report dialog (06b) |
| `/app/messages`, `/app/messages/:id` | Messages (07, 07b) |
| `/app/sessions` | Sessions (08) |
| `/app/sessions/:id` | Session detail (09 joined, 09b full + waiting list) |
| `/app/sessions/new` | Create session (10, 10b cancel dialog) |
| `/app/market` | Marketplace (11) |
| `/app/market/:id` | Listing (12), buy flow (12b–12d), report (12e) |
| `/app/sell` | Sell gear (13, 13b pending review) |
| `/app/profile` | My profile (14, 14b unsaved changes) |
| `/app/admin` | Moderation (15, 15b queue, 15c delete user) |
| Bell in the top bar | Notifications (16) |
| Ctrl K | Command palette (17) |
| `/app/settings` | Appearance (18) |
| `/app/settings/accessibility` | Accessibility (18a–18e) |
| `/app/help` | Help centre (19) |
| Offline | Offline banner (20) |
| `/kit` | Component kit |

## Keyboard shortcuts

| Keys | Does |
| --- | --- |
| Ctrl K | Search people, sessions, gear and actions |
| Ctrl N (Alt N in Chrome) | New session, or new listing in Market |
| Ctrl 1–5 (Alt 1–5 in Chrome) | Home, Players, Sessions, Market, Messages |
| Ctrl , | Settings |
| Ctrl Alt A | Accessibility settings |
| ? or Ctrl / | Shortcut cheat sheet |
| Esc | Close dialogs, menus and the intro |
| Ctrl | Stop narration |

Chrome doesn't let websites use Ctrl N or Ctrl 1–8, so Alt also works for those.

## Accessibility settings (all of them change the app)

Text size 100–200% (layouts reflow), bold text, six colour-blind modes including high contrast, screen narration using the Web Speech API with a caption bar, haptics (on devices that can vibrate), captions on voice notes, a strong focus ring, and reduce motion (also follows the OS setting). There's also a reset button. Settings are saved in `localStorage`.

Every page was checked with axe-core, the engine behind Lighthouse's accessibility score, in light and dark themes, and had zero violations.

## Folder layout

```text
kit/                  original design kit: tokens.json, art SVGs, hand PNGs, build brief
public/art/           wireframe props and topo backgrounds (light + dark), used as-is
public/hands/         hand images for the dap, compressed to WebP (4 MB → 363 KB)
src/styles/           tokens.css (light/dark/colour-blind), components.css (glass, buttons, …)
src/context/          theme, accessibility prefs, app state (mock auth, joins, messages…)
src/data/             mock players, sessions, listings, messages, admin records
src/components/       ui/ (buttons, inputs, chips…), layout/, cards/, overlays/, a11y/
src/pages/            public/ (intro, home), auth/, app/ (every app screen), Kit.tsx
```

Stack: Vite, React 19, TypeScript, Tailwind CSS 4, React Router 7, Framer Motion, Locomotive Scroll 5 (Lenis), lucide-react, Outfit + Inter via @fontsource.

Scrolling: Locomotive Scroll gives smooth scrolling and gentle `data-scroll-speed` parallax on the Home page. The native scrollbar is hidden and replaced by a 3px electric-blue progress bar across the top of every page. Dialogs and the command palette pause page scrolling while they're open. With Reduce motion on, smooth scrolling and parallax switch off and the page scrolls normally.
