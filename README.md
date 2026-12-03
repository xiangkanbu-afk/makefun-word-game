# Chainspell — a word-chain game

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xiangkanbu-afk/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xiangkanbu-afk/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Chainspell** is a word-chain game with a spellcasting twist, built for the make.fun bounty
“Build a Word Game People Want to Play”. You are a word-wizard: every word you cast must begin
with the last letter of the word before it, and the chain is your spell.

## How to play

- A word is on the table. Type a word that **starts with its last letter** and press Enter.
- The word must be in the built-in spellbook (2,300+ common English words) and not already used this run.
- **Scoring:** word length × 10, plus rare-letter bonuses (j/q/x/z +15 each, k/v +5 each). Chain milestones at 5 / 10 / 15.
- **Timer:** 20 seconds per word; every 10 words the cap drops by 1 second (minimum 8), so the duel speeds up.
- **Strikes:** wrong starting letter, unknown word, repeat, or timeout = one strike. Three strikes and the spell breaks.
- **Sparks (the twist):** cast a *loop word* — a word that starts and ends with the same letter — to earn a spark (max 2). A spark automatically absorbs your next strike.

The full rules are also on the game's own title screen, so the screenshots tell the whole story.

## Run it locally

No build step, no network, no dependencies — plain static files plus a tiny dev server:

```sh
node serve.ts            # then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open `game/index.html` in desktop Chrome.
Keyboard: type to enter a word, Enter to cast, Backspace to edit; buttons work with the mouse too.

Deterministic screenshot scenes: `game/index.html?shot=start|play|end&seed=1` (see `shots.json`).

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via the vendored library.
- `game/` — the game itself (`index.html`, `src/main.js`, `src/words.js`).
- `screenshots/` — title, mid-game and game-over screens.
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unchanged.
- `serve.ts` — local static server for `game/`.
