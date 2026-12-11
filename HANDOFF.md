# Dice Chess — Handoff (CS303 Final Project)

- **Repo:** https://github.com/SeaPolecat/cs303-final-project
- **Live site:** https://dice-chess-henna.vercel.app
- **Figma design:** https://www.figma.com/design/9lWZhY12EELfeldmqo5ztc/CS303-Final-%E2%80%94-Dice-Chess-UI?node-id=7-116

Chess where every capture is a dice duel. Two players meet in a lobby, one creates a table, the other joins, and the board updates for both players in real time.

## Team

| Who | Part |
|---|---|
| Alex | Server ↔ client: lobby, turns, move requests |
| Ethan | Database and sign-in (Auth.js: Guest, GitHub, Google) |
| Wayne | Chess logic: piece movement, captures, win and restart (`lib/board.ts`, `lib/moves.ts`, `app/components/Board.tsx`, shown at `/board-test`) |
| Siyu | UI design in Figma and the front end in styled-components (`app/`, `components/`) |

Each file starts with a comment that says who wrote it.

## How the game works

- Sign in as a guest (nickname only) or with GitHub / Google.
- The lobby lists open tables and refreshes every 10 s. A table expires after 5 minutes if nobody joins.
- In a match, each player's page checks the server every second, so moves show up for both players.
- **Captures are a dice duel**, rolled on the server: the attacker rolls 2 dice and keeps the higher one, the defender rolls 1. Higher roll wins: if the attacker wins, the capture happens; if the defender wins, the attacker loses the piece; a tie means nothing is captured. Roughly 58% attacker wins, 25% defender wins, 17% tie.
- Taking the king ends the game. A player can also resign.

## Run it locally

Requires Node.js 20 or newer.

1. Unzip, open a terminal in the project folder and run `npm install`.
2. Create a file named `.env.local` in the project folder with these variables. The values are not included in the zip; ask the team for them.

   | Variable | What it is |
   |---|---|
   | `MONGO_URI` | MongoDB Atlas connection string. Without it the app falls back to in-memory storage, which resets on every restart. |
   | `AUTH_SECRET` | Any random string, used to sign the session. |
   | `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | Optional. GitHub sign-in button appears only when these are set. |
   | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Optional. Google sign-in button appears only when these are set. |

3. Run `npm run dev` and open http://localhost:3000. Use `localhost`, not your network IP; sign-in fails on other host names.
4. To try a full match on one computer, open a second browser (or a private window) and sign in as a different guest.

Database: database `chess-database`, collections `matches` (games) and `users` (signed-in GitHub / Google users).

## Where things are

| Path | What it does |
|---|---|
| `app/page.tsx`, `components/lobby/` | Lobby: open tables, create and join |
| `app/play/[id]/page.tsx`, `components/game/` | Match page: board, dice duel, move list, resign |
| `app/login/page.tsx`, `components/LoginClient.tsx` | Sign-in page |
| `auth.ts`, `lib/player.ts`, `lib/userStore.ts` | Sign-in setup; `getPlayer()` returns who is signed in |
| `lib/api.ts` | Server actions the pages call (create, join, move, resign) |
| `lib/logic.ts`, `lib/rules.ts` | Match rules used by the live game, including the dice duel |
| `lib/matchStore.ts`, `lib/mongo.ts`, `lib/mock.ts` | Saving matches to MongoDB, or to memory when `MONGO_URI` is missing |
| `app/board-test/`, `lib/board.ts`, `lib/moves.ts` | Wayne's board and movement rules |
| `FRONTEND.md`, `INTEGRATION.md` | Notes on the front end and how the parts connect |

## Known gaps

- **The live match uses the basic rules in `lib/rules.ts`.** Wayne's full movement rules (`lib/moves.ts`) run on the `/board-test` page with local state and are not yet connected to matches. The two use different board formats (`{x, y}` positions vs. squares like `"e2"`), so connecting them needs a small conversion in `lib/rules.ts`.
- **Wayne's latest work is on the `wayne` branch** (win detection, restart, styling) and is not in `main` yet.
- **Alex's first server drafts are commented out** (`app/[match]/page.tsx`, `app/components/CreateLobby.tsx`, `JoinGame.tsx`, `MatchLogic.tsx`, `db.ts`). The working versions of that logic are `lib/api.ts`, `lib/logic.ts` and `lib/matchStore.ts`. Because `app/[match]/page.tsx` has no export, `next.config.ts` skips type errors during build.
- **GitHub / Google sign-in on the live site** depends on the callback URLs being registered in the OAuth apps: `https://dice-chess-henna.vercel.app/api/auth/callback/github` and `.../callback/google`. Guest sign-in always works.
