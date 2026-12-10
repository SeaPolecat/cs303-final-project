# Integration guide — connecting the back end

The UI is finished. Each part below has an owner who continues it. Keep the function names, arguments and return types, and the UI keeps working without changes.

| Part | File | Owner | Now |
|---|---|---|---|
| Server functions (lobby, match, moves) | `lib/api.ts`, `lib/matchStore.ts` | Alex | MongoDB when `MONGO_URI` is set, otherwise memory (`lib/mock.ts`) |
| Database (match documents) | `lib/mongo.ts` | Ethan | collection `matches` in database `chess-database` |
| Game + chess rules | `lib/logic.ts`, `lib/rules.ts` | Wayne | simplified rules (no check, castling, en passant) |
| Who the player is (auth) | `auth.ts`, `lib/player.ts` | Ethan | NextAuth: guest nickname, GitHub, Google; session cookie |

Shared types (the contract) are in `lib/game.ts`. Do not change them without telling Siyu, because the UI reads every field.

---

## 1. Server functions — `lib/api.ts` (Alex)

All are Server Actions (`"use server"`). The UI calls them like normal async functions.

| Function | Input | Returns | Called from | When |
|---|---|---|---|---|
| `listLobbies()` | — | `Lobby[]`, closing soonest first | lobby page | first load + every 10 s |
| `createLobby(name)` | table name | `{ id }` or `{ error }` | "start a new table" form | click create |
| `cancelLobby(id)` | match id | nothing | game page key "cancel table" | host gives up waiting |
| `joinLobby(id)` | match id | `{ id }` or `{ error }` | lobby table cell, game page join button | click join |
| `getMatch(id)` | match id | `Match` or `null` | game page | **every second** |
| `sendMove(id, Cur_loc, Move_loc)` | match id, `"e2"`, `"e4"` | `MoveResult` | game page | second click on a square |
| `resign(id)` | match id | nothing | game page key "resign" | second click (confirm) |

Who is calling: every function reads the signed-in player with `getPlayer()` (Ethan's `lib/player.ts`) on the server. The browser never sends a name or id.

Where matches are kept: with `MONGO_URI` set (in `.env.local`, or on Vercel), `lib/api.ts` uses `lib/matchStore.ts` (MongoDB); without it, `lib/mock.ts` (memory, for a quick local test). Both use the same game rules in `lib/logic.ts`. Change the server behaviour in `lib/matchStore.ts`.

### Rules each function must keep

These are things the UI relies on. `lib/matchStore.ts` (MongoDB) and `lib/mock.ts` (memory) both do all of them.

- **Table names:** trim + lowercase, must match `/^[a-z0-9-]{1,24}$/`. The name is also the match `id` and the URL (`/play/<id>`).
- **Errors:** return `{ error: "short sentence" }` instead of throwing. The UI shows the text as is. Messages used today: `"That table name is taken."`, `"This table was closed."`, `"Someone else joined first."`.
- **Expiry:** a table nobody joins closes 300 s after it was created (`expiresAt`). `listLobbies` and `getMatch` should not return expired waiting tables.
- **Joining:** set `join`, `white`, `black` and `status: "playing"` in **one** update, and only if `status` is still `"waiting"`, so two people can't join the same table. Colours are random. If the host or the existing joiner calls `joinLobby` again, just return `{ id }`.
- **getMatch is polled every second** by both players, so keep it a single `findOne`.
- **sendMove** must check turn → own piece → `legalMoves()` → duel (`rollDuel()`, on the server) → promotion → save → king check. On a bad move return `State: "error"` with a `message`; the UI shows it as "ILLEGAL MOVE".

---

## 2. Database — the match document (Ethan)

One document per match in `match-collection`, with exactly the fields of `Match` in `lib/game.ts`:

```ts
{
    id: "friday-blitz",          // table name = URL
    name: "friday-blitz",
    host: "guest:9f7c…",         // player id from sign-in
    hostName: "siyu",            // name to show
    join: "guest:051f…",         // null while waiting (Alex's "player2")
    joinName: "alex",
    white: "guest:051f…",        // player ids, null while waiting
    black: "guest:9f7c…",
    status: "playing",           // "waiting" | "playing" | "finished"
    expiresAt: 1764950000000,    // ms; only matters while waiting
    board: [["r","n","b","q","k","b","n","r"], ...],   // 8x8, row 0 = rank 8
    turn: "white",
    moveNo: 3,
    lastMove: ["e2", "e4"],      // null before the first move
    lastDuel: null,              // or { from, to, attacker, attackerDice, defenderDice, winner }
    winner: null,                // "white" | "black" when finished
    endReason: null,             // "king" | "resign"
    log: ["e2-e4", "e7-e5", "d1xd7 ⚄ lost"]
}
```

Board: uppercase = white, lowercase = black, `"."` = empty. `Pieces_loc` in `MoveResult` is the same board as 8 strings (`"rnbqkbnr"`), built with `toRows(board)`.

Compared with Alex's `types.tsx` (`host`, `player2`, `hostPieces`, `player2Pieces`): `player2` becomes `join`, and one shared `board` replaces the two piece lists, because the UI and the duel logic need to know which piece is on which square.

Suggested index: unique on `id`.

---

## 3. Chess rules — `lib/rules.ts` (Wayne)

| Function | Input | Returns |
|---|---|---|
| `legalMoves(board, from)` | 8×8 board, square like `"e2"` | squares the piece may move to, e.g. `["e3", "e4"]` |
| `rollDuel()` | — | `{ attackerDice: [a, b], defenderDice: [d], winner }` |

`legalMoves` is used twice: by the UI to draw the green dots / dashed rings, and by `sendMove` on the server to reject bad moves. Replace its inside with the full rules; keep the signature. `rollDuel` already follows the agreed rule (attacker keeps the higher of two dice, defender rolls one, a tie cancels the move).

---

## 4. Auth — `auth.ts`, `lib/player.ts` (Ethan)

Sign-in is NextAuth (guest nickname, GitHub, Google). The session is a cookie.

| Function | Where | Returns |
|---|---|---|
| `getPlayer()` | server only (`lib/player.ts`) | `{ id, name, isGuest }` or `null` |
| `requirePlayer()` | server only | same, or throws if not signed in |

How the front end uses it:
- Pages (`app/page.tsx`, `app/play/[id]/page.tsx`) call `getPlayer()`; not signed in → redirect to `/login?next=…`. The player is passed to the page as a prop.
- `lib/api.ts` calls `getPlayer()` inside every action, so ids can't be faked from the browser.
- Matches store ids (`host`, `join`, `white`, `black`) and names to show (`hostName`, `joinName`).
- Sign-in buttons call `lib/authActions.ts` (`signInAsGuest`, `signInWith`, `signOutNow`).

Environment variables: `AUTH_SECRET` (required), and `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` for those buttons (the login page hides a button whose ID is not set).

---

## Test after connecting

1. `npm run dev`, open two windows (normal + private), sign in as two different users.
2. Create a table in one; it shows up in the other within 10 s.
3. Join it; both pages switch to the board and show their colours.
4. Play a few moves including a capture; the dice duel shows on both screens.
5. Resign; both screens show the result.
6. Create a table and wait 5 minutes; it disappears from the lobby.
