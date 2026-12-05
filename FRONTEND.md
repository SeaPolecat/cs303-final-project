# Front end — how it fits together

Design: Figma "CS303 Final — Dice Chess UI", page **V2 · Device** (key screens, components, interaction states).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 in **two** browser windows (one normal, one private). Enter a different name on the login page in each, create a table in one, join it from the other, and play. No database is needed yet.

## Pages

| Route | File | What it shows |
|---|---|---|
| `/login` | `app/login/page.tsx` → `components/LoginClient.tsx` | Pick a name (no password). Every page sends you here first if you have no name |
| `/` | `app/page.tsx` → `components/lobby/LobbyClient.tsx` | Open tables (5-minute countdown, refresh every 10 s), create a table, join a table |
| `/play/<table>` | `app/play/[id]/page.tsx` → `components/game/GameClient.tsx` | Waiting for opponent, colour reveal, board, dice duel, game over |

## Who did what

**Siyu (front end):** UI design in Figma, every page and component in `app/` (except `app/[match]`, `app/components`) and `components/`, design tokens (`lib/theme.ts`, `lib/fonts.ts`), shared types (`lib/game.ts`), the back-end interface (`lib/api.ts`), and temporary stand-ins so the UI can be played before the back end is done (`lib/mock.ts`, `lib/rules.ts`, `components/usePlayer.ts`). Every file Siyu wrote starts with a `Written by Siyu` header.

**Alex:** `db.ts`, `types.tsx`, `app/[match]`, `app/components` (untouched by the front end).

## Connecting the back end

See **[INTEGRATION.md](INTEGRATION.md)**: every port, its owner, inputs, outputs, and what the database must store.

## Styling

React + **styled-components** (course style). No CSS files.

- `lib/theme.ts` — all colours, timings and font stacks as plain TS objects. Use them inside styled blocks: `color: ${colors.ink};`. No CSS `var(--…)` and no hex codes in components.
- `lib/fonts.ts` — the four next/font fonts.
- `components/GlobalStyle.tsx` — `createGlobalStyle`: reset, page background, focus ring.
- `components/ui.tsx` — shared pieces: `Page`, `Oled*`, `Button`, `Field`, `TextButton`.
- Each component keeps its own `styled.*` blocks at the top of the file; states use `$`-props (e.g. `$active`, `$selected`).
- `components/lobby/` — lobby page pieces: `LobbyClient` (page), `CreateTable`, `LobbyStats`, `TableCell`, `time.ts`.
- `components/game/` — game page pieces: `GameClient` (page + state), `ChessBoard`, `PlayerStrip`, `ScreenMessage`, `DuelScreen`, `MoveLog`, `GameKeys`.
- Code style (same as MP4): a `/* comment */` above every styled block, one CSS property per line, `//` above functions and state groups, `{/* comment */}` before each JSX section. No inline `style={{}}` (one exception: the countdown bar width, which changes every second), no nested ternaries — use `if / else`.
- Selectors: `&` = the styled component itself; `:hover` / `:active` / `:focus` / `:disabled` = states (pseudo-classes); `::before` / `::after` / `::placeholder` = extra shapes drawn by CSS (pseudo-elements, need `content: ""`). Each one has a short comment where it is used.
- `lib/registry.tsx` + `compiler.styledComponents` in `next.config.ts` let Next.js render the styles on the server.
