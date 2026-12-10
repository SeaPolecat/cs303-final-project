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
| `/login` | `app/login/page.tsx` → `components/LoginClient.tsx` | Sign in: guest nickname, GitHub or Google (Ethan's auth). Every page sends you here first if you are not signed in |
| `/` | `app/page.tsx` → `components/lobby/LobbyClient.tsx` | Open tables (5-minute countdown, refresh every 10 s), create a table, join a table |
| `/play/<table>` | `app/play/[id]/page.tsx` → `components/game/GameClient.tsx` | Waiting for opponent, colour reveal, board, dice duel, game over |

## Who does what

| Part | Files | Owner |
|---|---|---|
| UI design (Figma) + front end | `app/` pages, `components/`, `lib/theme.ts`, `lib/fonts.ts`, `lib/registry.tsx` | Siyu |
| Shared types | `lib/game.ts` | Siyu + Alex |
| Server functions | `lib/api.ts`, `lib/matchStore.ts`, `lib/mock.ts` | Alex |
| Database + sign-in | `lib/mongo.ts`, `auth.ts`, `lib/player.ts`, `lib/userStore.ts` | Ethan |
| Sign-in page + buttons | `components/LoginClient.tsx`, `lib/authActions.ts` | Siyu |
| Game and chess rules | `lib/logic.ts`, `lib/rules.ts`, `lib/board.ts`, `lib/moves.ts` | Wayne |

Each file names its owner in the comment at the top.

## Connecting the back end

See **[INTEGRATION.md](INTEGRATION.md)**: every port, its owner, inputs, outputs, and what the database must store.

## Styling

- styled-components, no CSS files.
- Colours and fonts: `lib/theme.ts`.
- Shared pieces (buttons, screens, inputs): `components/ui.tsx`.
