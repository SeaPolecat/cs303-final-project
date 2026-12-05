# Front end — how it fits together

Design: [Figma — Dice Chess UI](https://www.figma.com/design/9lWZhY12EELfeldmqo5ztc), page **V2 · Device**.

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

- styled-components, no CSS files.
- Colours and fonts: `lib/theme.ts`.
- Shared pieces (buttons, screens, inputs): `components/ui.tsx`.
