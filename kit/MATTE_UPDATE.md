# Matte colour update (29 Nov) — change request for the existing Synergy site

People who tested Synergy said the colours feel **overwhelming in both light and dark**: pure white, near-black, electric blue and neon glows are too sharp. The Figma file and slides are now on a **matte** palette, so the website must match.

This is mostly a colour change. Do not change layouts, copy, routes or behaviour, except the one removal in section 0. Ask me before any commit or push.

## 0. Remove the live pill

If the site has it, remove the small pill above the Home hero headline that says "Games happening near you in Lahore, right now" (with the dot), everywhere it appears, including any component, story or copy file. Close the gap so the headline sits where the pill was. It has also been removed from the Figma file and the brief.

## 1. `src/styles/tokens.css` — replace the theme values

Light (`:root, [data-theme='light']`):

| Variable | Old | New |
| --- | --- | --- |
| `--bg` | `#f6f7f9` | `#f2f1ee` |
| `--surface`, `--raised` | `#ffffff` | `#faf9f7` |
| `--tile` | `#edf0f5` | `#eceae6` |
| `--sec-fill` | `#e4e7ec` | `#e6e4df` |
| `--ink` | `#0e1116` | `#2e3138` |
| `--ink-2` | `#5b6270` | `#6a6f78` |
| `--ink-3` | `#9aa1ad` | `#a4a8af` |
| `--accent` (and `--accent-btn` if it exists) | `#2f5bff` | `#5b6fa8` |
| `--on-accent` | `#ffffff` | `#faf9f7` |
| `--danger` | `#e5484d` | `#b4564f` |
| `--warning` | `#c27c0e` | `#a8823f` |
| `--success` | `#1f8a55` | `#5e8b68` |
| `--scrim` | `rgba(14,17,22,.32)` | `rgba(46,49,56,.28)` |
| `--line` / `--line-strong` | ink at 10% / 18% | `rgba(46,49,56,.10)` / `rgba(46,49,56,.16)` |
| `--glass-thin/card/overlay` | white at .62/.74/.92 | `rgba(250,249,247,.62/.78/.94)` |
| `--elev-card/overlay/lift` | `rgba(27,36,51,…)` | same sizes, colour `rgba(46,49,56,…)` and about 20% lower alpha |

Dark (`[data-theme='dark']`):

| Variable | Old | New |
| --- | --- | --- |
| `--bg` | `#07080b` | `#1b1d21` |
| `--surface` | `#15171c` | `#25282d` |
| `--raised` | `#0e0f13` | `#202327` |
| `--tile` | `#0a0b0e` | `#1f2125` |
| `--sec-fill` | `#1a1d24` | `#2a2d33` |
| `--ink` | `#f5f6f8` | `#e7e5e0` |
| `--ink-2` | `#a3a9b5` | `#a9adb3` |
| `--ink-3` | `#6b7280` | `#7c8088` |
| `--accent` (and `--accent-btn`) | `#4d7cff` | `#8494c8` |
| `--on-accent` | `#ffffff` | `#1b1d21` (dark text on the soft accent, for contrast) |
| `--danger` | `#ff5a5a` | `#c9736c` |
| `--warning` | `#ffc857` | `#cdb074` |
| `--success` | `#3dd68c` | `#86a88f` |
| `--scrim` | `rgba(0,0,0,.6)` | `rgba(0,0,0,.5)` |
| `--glass-*` | white at .04/.065, overlay `rgba(30,33,40,.86)` | `rgba(250,249,247,.04/.06)`, overlay `rgba(43,46,52,.9)` |
| `--elev-*` | black .5/.6 | black .35/.45 |

**Leave the colour-blind palettes and High contrast exactly as they are.** Those are accessibility modes and are meant to be strong.

## 2. Glows, art and motion

- Every accent glow (blurred accent ellipses, the primary button glow, focus halos) goes to **at most 4–6% opacity**, with no neon halos. A flat primary button is fine.
- The topographic line backgrounds and the wireframe terrain go to **about 60% of their current opacity**.
- Replace `public/art/light/*.svg` and `public/art/dark/*.svg` with the new files in `kit/assets/art/`, which are already recoloured.
- Regenerate `public/hands/*.webp` from `kit/assets/hands/*.png`, whose lines are already toned to the muted slate blue. Keep the same names and the same quality settings you used before.
- Do a quick search for hard-coded old colours (`#2f5bff`, `#4d7cff`, `#0e1116`, `#07080b`, `#ffffff`, `#f5f6f8`) outside `tokens.css` and switch them to tokens.

## 3. Check

- Look at Home, the loading dap, Find players, Session detail, Settings → Accessibility and `/kit`, in **light and dark**. Nothing should be pure white, pure black or electric blue.
- Run the contrast check again: body text ≥ 4.5:1, and text on the accent in both themes ≥ 4.5:1.
- `npm run build` must pass. Then show me screenshots before any commit or push.

The full tokens are in `kit/tokens.json` and section 4 of `kit/SYNERGY_WEBSITE_BUILD.md`.
