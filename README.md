# GDGoC CYCU Webgame

Club website of GDG on Campus CYCU (中原大學開源軟體開發社) with an interactive story/quiz game,
built with React 19, TypeScript and Vite. First-time visitors start in the game; finishing it plays
a Linux-style boot sequence that reveals the club site. Returning visitors land on the club site and
can reopen the game with PLAY GAME.

## Development

Requires Node.js 20.19 or later.

```bash
npm install
npm run dev
```

In development, `/?preview=boot` replays the boot sequence once without touching the completion
cookie. This route is disabled in production builds.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and production build into `dist/` |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | ESLint |
| `npm test` | Vitest (jsdom) |
| `npm run validate` | typecheck, lint, test and build in sequence |

## Content

Site, game and calendar content are JSON files under `public/data/`, fetched at runtime and
validated before use. See [CONTENT.md](CONTENT.md) for the fields and rules.

## Languages (i18n)

The site and game are available in Traditional Chinese (`zh-TW`, the original) and English (`en`),
without an i18n library:

- UI text that lives in code is in `src/i18n/messages.ts` (one dictionary per locale; the English one
  is type-checked against the zh-TW shape, so a missing key fails `npm run typecheck`).
- Content translations sit beside the originals under `public/data/en/` with the same file names.
  A missing English file falls back to the zh-TW one.
- The **LANG** toggle (bottom right, next to MOTION / SOUND) switches language and saves the choice in
  `localStorage` (`gdgoc:locale`). Without a saved choice, the first browser language that is Chinese or
  English decides; anything else gets English.
- Switching keeps the page and game progress: new-language content loads in the background.
- Stylised English HUD labels (OPEN MODULE, PROJECT: UNKNOWN, MOTION ON, …) are part of the design and
  stay English in both languages.

To add a language: add it to `LOCALES` in `src/i18n/locales.ts`, add its dictionary to
`src/i18n/messages.ts`, and add `public/data/<locale>/`. `src/i18n/content-parity.test.ts` checks that
every translated file has the same structure, ids, answers and dates as the original.

## Project layout

| Path | Contents |
|---|---|
| `src/app/` | `App.tsx`: switches between game and club site, runs the boot handoff, restores focus |
| `src/features/` | Screens by feature: `site/` (club site sections), `game/`, `home/`, `opening/`, `story/`, `modules/`, `quiz/`, `ending/` (boot sequence; timings in `ending/boot-sequence.ts`) |
| `src/components/` | Shared UI (`ui/`: Button, CyberButton, ClubLogo, toggles, …) and layout (`layout/`: SiteSection, SectionHeading, GameTopBar, HudCorners) |
| `src/hooks/` | Game flow, JSON loading (`useJsonResource`, `useMonthlyCalendar`), typewriter, anchor navigation |
| `src/lib/` | `content.ts` (JSON fetch), `storage.ts` (cookies / localStorage keys), registration-link rules |
| `src/data/` | Content validators (`content-loader.ts`) |
| `src/motion/`, `src/audio/` | MOTION and SOUND preferences; sounds are synthesised with Web Audio |
| `src/i18n/` | Locales, UI dictionaries, `I18nProvider` / `useI18n` (see Languages) |
| `src/styles/` | All CSS, imported through `index.css` |

### Styles

`src/styles/index.css` imports every stylesheet. **The import order is part of the cascade; do not
reorder it.**

1. `tokens.css`: design tokens (colours, fonts, z-index layers, breakpoint notes)
2. `base.css`: reset, `body`, `button`
3. `game/*.css`: game screens in their original order (home, scene, hud, opening, terminal, story,
   module, buttons, quiz, feedback, restored, animations, responsive)
4. `effects.css`: game interaction layer (entrances, hover/press states) and the MOTION/SOUND controls
5. `club-logo.css`: `<ClubLogo>`, used by both the site and the game
6. `site.css`: club site
7. `app.css`: App shell (game container, BACK TO CLUB)
8. `experience.css`: loading/error screen, site focus styles, scroll entrances, header responsive overrides
9. `boot-completion.css`: boot sequence and site reveal
10. `reduced-motion.css`: every MOTION-off / reduced-motion rule (must stay last)

## Tests

Tests sit next to the code (`*.test.ts(x)`). `src/app/App.boot-contract.test.tsx` pins the class
names and phases that `boot-completion.css` relies on. When you change the boot sequence's classes
or phases, update its contract list too.

## Other files

- `script.js`, `questions.js` and `plot.js` in the project root are the original vanilla-JS game,
  kept for reference only. `index.html` does not load them.
- `architecture-map.md`, `dependency-map.md`, `refactor-risks.md` and `refactor-plan.md` are the
  refactor analysis and plan. Their file and line references describe the code at analysis time.
  Per-phase verification records are in `docs/refactor-screenshots/`.
