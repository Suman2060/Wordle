# Review: Suman2060/Wordle — full codebase review

A React + TypeScript (CRA + Tailwind) Wordle clone. The core game logic is solid — the `checkGuess` duplicate-letter handling is done correctly with the standard two-pass algorithm, the state is cleanly modeled with enums, and the code is well-organized into hooks/components/utils. The main problems are a **double-submission bug** that can consume multiple attempts on a single word, a couple of correctness/UX gaps in the reveal animation, a leftover `console.log` that leaks the answer, a failing boilerplate test, and several invalid Tailwind classes. None of it is hard to fix. This is genuinely good work for an intern; the notes below are about polishing it to "ship-ready."

## Blocking

### `src/hooks/useWordle.ts:57` — `submitGuess` can be fired repeatedly during the reveal, adding the same guess multiple times

**Severity:** Blocking
**What:** `submitGuess` sets `isRevealing = true` and then does the real work inside a `setTimeout(..., 1000)`. Nothing blocks a _second_ submit during that 1-second window. Because `currentGuess` isn't cleared until the timeout fires, pressing **Enter** again (physical keyboard or the on-screen key) re-runs `submitGuess` with the same still-valid word. Each press schedules another timeout, and each timeout appends another `GameGuess`. Concretely: type `react`, then tap Enter 3× quickly → the board fills with three identical `react` rows and you've burned 3 of your 6 attempts on one word. It can also append a guess _after_ the game has already been won.
**Fix:** Guard the entry and include `isRevealing` in the dependency array:

```ts
const submitGuess = useCallback(() => {
  if (isRevealing) return;                     // <-- add
  if (currentGuess.length !== GAME_CONFIG.WORD_LENGTH) { ... }
  ...
}, [currentGuess, targetWord, isRevealing]);   // guesses.length is unused; isRevealing is needed
```

### `src/hooks/useWordle.ts:41-55` — `addLetter`/`removeLetter` aren't blocked during the reveal

**Severity:** Blocking (same root cause as above)
**What:** `removeLetter` has no guards at all, and neither function checks `isRevealing`. While a guess is animating, `currentGuess` still holds the submitted word, so a Backspace deletes a letter from a word that's mid-reveal. The pending `setTimeout` then scores the _closure's_ `currentGuess` (the full word) and blindly overwrites state with `setCurrentGuess("")`, so the board briefly shows a half-word and jumps. Input during the reveal should simply be ignored.
**Fix:** Add the same `isRevealing` guard to both, e.g.:

```ts
const removeLetter = useCallback(() => {
  if (isRevealing || gameState !== GameState.PLAYING) return;
  setCurrentGuess((prev) => prev.slice(0, -1));
}, [isRevealing, gameState]);
```

(and add `!isRevealing` to the `addLetter` condition). Fixing the Blocking issue above largely resolves this too, but the explicit guards make the intent clear.

## Suggestions

### `src/utils/gameLogic.ts:12` — `console.log` leaks the answer to the browser console

**Severity:** Suggestion
**What:** `getRandomWord` logs the chosen target word (`console.log(TARGET_WORDS[randomIndex])`). Anyone with DevTools open sees the answer immediately, and it's leftover debug output that shouldn't ship.
**Fix:** Delete the `console.log` line. (For a client-only game the word is always discoverable in memory anyway, but you shouldn't hand it to the player in plain text.)

### `src/components/Board/Board.tsx:41-42` + `src/hooks/useWordle.ts:74-89` — the flip animation reveals _before_ the colors exist

**Severity:** Suggestion
**What:** In real Wordle each tile flips and reveals its color. Here, `isRevealing` becomes true while the row is still the _typed string_ (states are `FILLED`, no colors). The tiles flip white, and the scored colors only appear ~1000ms later when `setGuesses` runs and the row switches to the completed guess — after `isRevealing` has already flipped back to false. So the flip and the color reveal are decoupled: you see a blank flip, then colors pop in. It "works" only because the 1000ms timeout roughly matches the animation length; change either constant and it desyncs.
**Fix:** Score the guess _first_ and render the colored row while it flips, staggering per-tile via `animation-delay` so each tile reveals its own color as it flips. The cleanest version computes `states` synchronously, pushes the guess into `guesses`, and drives `isRevealing` off the last row rather than a magic-number timeout.

### `src/data/wordlist.ts:6` + `src/utils/gameLogic.ts:17` — validate against a `Set`, not `Array.includes`

**Severity:** Suggestion
**What:** `VALID_WORDS` is a large array (every 5-letter English word, ~15k entries) and `isValidWord` does `VALID_WORDS.includes(...)` — an O(n) linear scan on every submit. A `Set` gives O(1) lookups and reads cleaner.
**Fix:**

```ts
export const VALID_WORDS = new Set(
  englishWords.filter((w: string) => w.length === 5),
);
export const TARGET_WORD_SET = new Set(TARGET_WORDS);
// isValidWord:
const w = word.toLowerCase();
return VALID_WORDS.has(w) || TARGET_WORD_SET.has(w);
```

### `src/data/wordlist.ts:1` — bundling the entire English dictionary is heavy

**Severity:** Suggestion
**What:** `an-array-of-english-words` ships ~275k words (multiple MB) into the client bundle just to validate 5-letter guesses. That's a large download for a small game.
**Fix:** Not urgent, but consider filtering to 5-letter words at build time (a small generated JSON) or a dedicated 5-letter wordlist package. Keeps the bundle small.

### `src/App.test.tsx:5-8` — the only test is failing CRA boilerplate

**Severity:** Suggestion
**What:** The test asserts `getByText(/learn react/i)`, which no longer renders anything in this app — `npm test` fails out of the box. A failing default test is worse than no test because it trains you to ignore red.
**Fix:** Replace it with a real test (e.g. render `<Home>` and assert the "Play New Game" button appears, or test `checkGuess("crane", "cabin")` returns the expected `TileState[]`). `checkGuess`/`isGameWon` are pure functions and easy to unit-test.

### `src/components/Board/Board.tsx:30` + `src/components/Tile/Tile.tsx:17-27` — `FILLED` tiles have no styling

**Severity:** Suggestion
**What:** A tile the user has typed but not yet submitted gets `state = TileState.FILLED`, but `Tile` only styles `correct/present/absent/empty` — there's no `filled` branch. So a typed-but-unsubmitted letter renders with just the base `border-2` (default border color) and no background, looking different from both empty and scored tiles.
**Fix:** Add a filled case, e.g. `"bg-white border-gray-500 text-black": state === "filled"`, so typed letters get a visibly darker border like real Wordle.

## Nits

### `src/components/Tile/Tile.tsx:20-23` — compare against the `TileState` enum, not string literals

**Severity:** Nit
**What:** `state === "correct"` etc. work only because the enum values happen to be those strings. You lose the type safety the enum gives you — a typo like `"corect"` compiles fine and silently never matches.
**Fix:** `state === TileState.CORRECT`, `TileState.PRESENT`, etc. Same point applies to using enum members consistently in `Keyboard.getKeyState` (it returns raw `"unused"/"correct"` strings instead of the `KeyState` enum that's defined for exactly this).

### `src/types/games.ts:7-10,26-31` — dead types

**Severity:** Nit
**What:** `KeyboardKey` interface and the `KeyState` enum are declared but never used (`getKeyState` returns plain strings). Either wire them in or remove them so the types reflect reality.

### `src/utils/constants.ts:5` + `src/types/games.ts:35` — `KEY_ATTEMPTS` is redundant

**Severity:** Nit
**What:** `KEY_ATTEMPTS: 6` and `MAX_ATTEMPTS: 6` are both defined and only `MAX_ATTEMPTS` is used. Two sources of truth for "number of guesses" invite drift.
**Fix:** Drop `KEY_ATTEMPTS`.

### `src/components/Home/Home.tsx:9,17,25` — invalid / inconsistent Tailwind classes

**Severity:** Nit
**What:**

- `bg-white-900` (line 9) isn't a real class — `white` has no numeric shades, so the background silently does nothing.
- `text-Black-400` (line 17) has a capital `B` and `black` has no shades — also a no-op.
- The button is `bg-red-500` with `hover:bg-green-700` (line 25) — hovering flips red→green, which looks like a bug to the user.
- The `<h1>` reads `Wordle@` (line 12) — stray `@`.
  **Fix:** Use valid classes (`bg-gray-900`/`bg-white`, `text-gray-800`), pick one coherent hover color, and drop the `@`.

### `src/components/Home/Home.tsx:1` + `src/components/Keyboard/Keyboard.tsx:1` — unused `React` import

**Severity:** Nit
**What:** With the new JSX transform (`"jsx": "react-jsx"` in tsconfig) you don't need `import React`. It's imported but unused in both files.
**Fix:** `import { useEffect } from "react";` in Keyboard; drop the import entirely in Home.

### `src/hooks/useWordle.ts:37-39` — `useEffect` missing its dependency

**Severity:** Nit
**What:** The init effect calls `newGame()` with a `[]` dep array; `react-hooks/exhaustive-deps` will warn. It's functionally fine because `newGame` is stable (`useCallback([])`), but list it to silence the lint and document intent: `useEffect(() => { newGame(); }, [newGame]);`.

### `src/hooks/useWordle.ts:60,67` — error-clear timeouts stack and aren't cleaned up

**Severity:** Nit
**What:** Each `setError(...)` schedules a bare `setTimeout` to clear it. Rapid invalid submits stack overlapping timers, and none are cleared on unmount (React will warn if it fires after unmount). Minor, but a single `useEffect` that clears `error` after a delay (keyed on `error`) is tidier.

### `src/utils/gameLogic.ts:19` — pointless type casts

**Severity:** Nit
**What:** `word as VaildWord` where `VaildWord = string` is a no-op cast. Also note the type name is misspelled `VaildWord` → `ValidWord`.

### Comment typos throughout

**Severity:** Nit
**What:** `Frist pass` / `MArk present` / `occurance` (`gameLogic.ts:28,32,41`), `completed gu` (`Board.tsx:60`). Harmless, but clean them up — comments are read by reviewers. A few comments are also just self-notes (`// TOBE ASKED`, `//NOTE : This whether it is returning...`) that should be resolved or removed before merging.
