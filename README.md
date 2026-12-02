# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sompong1933/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sompong1933/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Compound Clash** — catch falling word-parts and forge compound words before they hit the floor. An original browser word game built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, plain static files under `game/`.

## How to play

Word-parts rain down the screen: SUN, FIRE, BOOK, CUP, LIGHT, FLY… Click tiles in order (or type a letter to jump to a part), then press ENTER to forge. If the parts join into a real **compound word**, they explode for points:

- **SUN + LIGHT = SUNLIGHT** · FIRE + FLY = FIREFLY · BOOK + WORM = BOOKWORM
- Points = word length × 10 × combo multiplier (up to ×5 for chained forges)
- A wrong forge costs 25 points; a tile touching the red danger line costs 1 of 3 lives
- Every 5 forged words the level rises and tiles fall faster
- 400+ compound words hide in the tiles — and one part can finish several words: LIGHT completes SUNLIGHT, MOONLIGHT and STARLIGHT, so every drop is a small decision

Controls: click / type a letter to pick · ENTER forge · BACKSPACE unpick · P pause · M sound · R restart after game over.

## Files

- `game/index.html` — the page; `game/game.js` — canvas renderer, input, sound
- `game/logic.js` — the pure game state machine (no DOM; Node-tested end to end)
- `game/words.js` — the 400+ compound-word list the game validates against
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four staged renders of the game's own code (title, play, forge, game over)

---

<sub>Entered on [make.fun](https://make.fun/?ref=qinoy-cow&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
