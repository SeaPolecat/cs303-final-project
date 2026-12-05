# Integration guide — connecting the back end

Written by Siyu (front end). The UI is finished and runs on stand-ins. Each stand-in is a **port**: replace what is inside it, keep its name, arguments and return type, and the UI keeps working without changes.

| Port | File | Owner | Stand-in today |
|---|---|---|---|
| Server functions (lobby, match, moves) | `lib/api.ts` | Alex | forwards to `lib/mock.ts` (in-memory) |
| Database (match documents) | `lib/api.ts` → your Mongo code | Ethanol | `lib/mock.ts` keeps matches in a `Map` |
| Chess rules | `lib/rules.ts` | Wayne | simplified rules (no check, castling, en passant) |
| Who the player is (auth) | `components/usePlayer.ts` | Ethanol | a name in `localStorage` |

Shared types (the contract) are in `lib/game.ts`. Do not change them without telling Siyu, because the UI reads every field.

---

## 1. Server functions — `lib/api.ts` (Alex)

All are Server Actions (`"use server"`). The UI calls them like normal async functions.

| Function | Input | Returns | Called from | When |
|---|---|---|---|---|
| `listLobbies()` | — | `Lobby[]`, closing soonest first | lobby page | first load + every 10 s |
| `createLobby(name, host)` | table name, host name | `{ id }` or `{ error }` | "start a new table" form | click create |
| `cancelLobby(id, host)` | match id, host name | nothing | game page key "cancel table" | host gives up waiting |
| `joinLobby(id, player)` | match id, player name | `{ id }` or `{ error }` | lobby table cell, game page join button | click join |
| `getMatch(id)` | match id | `Match` or `null` | game page | **every second** |
| `sendMove(id, player, Cur_loc, Move_loc)` | match id, player, `"e2"`, `"e4"` | `MoveResult` | game page | second click on a square |
| `resign(id, player)` | match id, player name | nothing | game page key "resign" | second click (confirm) |

How to switch one function from the mock to the database:

```ts
// before
export async function getMatch(id: string): Promise<Match | null> {
    return mock.getMatch(id);
}

// after (example)
export async function getMatch(id: string): Promise<Match | null> {
    const matches = await getCollection("match-collection");
    const doc = await matches.findOne({ id });

    if (!doc) {
        return null;
    }

    // Server Actions can only send plain objects: drop Mongo's _id
    const { _id, ...match } = doc;
    return match as unknown as Match;
}
```

`getCollection` is the helper already in `db.ts`. Switch functions one at a time and test after each one. When none of them calls `mock.` any more, delete `lib/mock.ts`.

### Rules each function must keep

These are things the UI relies on. The mock already does all of them, so `lib/mock.ts` is a working reference.

- **Table names:** trim + lowercase, must match `/^[a-z0-9-]{1,24}$/`. The name is also the match `id` and the URL (`/play/<id>`).
- **Errors:** return `{ error: "short sentence" }` instead of throwing. The UI shows the text as is. Messages used today: `"That table name is taken."`, `"This table was closed."`, `"Someone else joined first."`.
- **Expiry:** a table nobody joins closes 300 s after it was created (`expiresAt`). `listLobbies` and `getMatch` should not return expired waiting tables.
- **Joining:** set `join`, `white`, `black` and `status: "playing"` in **one** update, and only if `status` is still `"waiting"`, so two people can't join the same table. Colours are random. If the host or the existing joiner calls `joinLobby` again, just return `{ id }`.
- **getMatch is polled every second** by both players, so keep it a single `findOne`.
- **sendMove** must check turn → own piece → `legalMoves()` → duel (`rollDuel()`, on the server) → promotion → save → king check. On a bad move return `State: "error"` with a `message`; the UI shows it as "ILLEGAL MOVE".

---

## 2. Database — the match document (Ethanol)

One document per match in `match-collection`, with exactly the fields of `Match` in `lib/game.ts`:

```ts
{
    id: "friday-blitz",          // table name = URL
    name: "friday-blitz",
    host: "siyu",
    join: "alex",                // null while waiting (Alex's "player2")
    white: "alex",               // null while waiting
    black: "siyu",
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

## 4. Auth — `components/usePlayer.ts` (Ethanol)

| Function | Today | After real sign-in |
|---|---|---|
| `usePlayer()` | name from `localStorage` | the signed-in user's name |
| `setPlayer(name)` | saves the name | your sign-in call |

Keep the three return values of `usePlayer()`: `null` = still loading, `""` = not signed in (pages redirect to `/login`), `"siyu"` = signed in.

Security note: today the browser sends `player` to every server function. Once sign-in exists, read the user from the session inside `lib/api.ts` instead of trusting that argument.

---

## Test after connecting

1. `npm run dev`, open two windows (normal + private), sign in as two different users.
2. Create a table in one; it shows up in the other within 10 s.
3. Join it; both pages switch to the board and show their colours.
4. Play a few moves including a capture; the dice duel shows on both screens.
5. Resign; both screens show the result.
6. Create a table and wait 5 minutes; it disappears from the lobby.
