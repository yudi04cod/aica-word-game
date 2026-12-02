[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudi04cod/aica-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudi04cod/aica-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Loomwords

**Forge words from one shared loom — and never drop the thread.**

Loomwords is a small, original browser word game built for the
[make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Referral code: `38m33ybw`

## The twist: the thread

Each round deals a fresh loom of 12 letter tiles, and you have 60 seconds
to forge as many words as you can from it. Every word after the first must
share at least one letter with the word before it — the thread that holds
the round together. Shared letters pay +2 points each, so the best plays
weave long words through the letters you already used.

## Rules

- 3 rounds, 60 seconds each, a fresh 12-tile loom every round.
- Words of 3–7 letters, from the loom — each tile once per word.
- After your first word, each new word must share a letter with the last one.
- Score: 1 point per letter, +2 per shared letter, +5 for a 7-letter Full Weave.
- No word twice in a round.

## Controls

- **A–Z** type a letter · **Enter** forge the word · **Backspace** undo a letter · **Esc** clear
- Mouse: click the loom tiles, then Forge.

## Play it

No install, no network, no build step — serve `game/` with any static server
and open `game/index.html` in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

Vanilla JavaScript only, no libraries. The entry program `main.ts` (Node 22,
standard library only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page shell
- `game/styles.css` — the loom-and-thread look
- `game/src/words.js` — the game's own word list
- `game/src/loom.js` — dealing the loom, forgeable words, the thread rule
- `game/src/scoring.js` — how a forged word scores
- `game/src/state.js` — screens, rounds, timer, forged words
- `game/src/render.js` — draws every screen from the state
- `game/src/input.js` — keyboard and mouse input
- `game/src/shots.js` — fixed demo scenes for the screenshots
- `game/src/main.js` — boots the game
- `main.ts` — the make.fun hand-in program
- `screenshots/` — real renders of the game in a browser

## License

MIT — see [LICENSE](LICENSE).
