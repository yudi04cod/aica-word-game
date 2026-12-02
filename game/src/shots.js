// shots.js — fixed demo states for screenshots.
// Opening the game with ?shot=start, ?shot=play or ?shot=end shows a
// deterministic scene of the real game (same code, same screens a player
// sees), so the screenshots are honest renders of the app itself.
import { newGame, startRound } from "./state.js";
import { scoreWord } from "./scoring.js";
import { sharedLetters } from "./loom.js";

const DEMO_LOOM = ["W", "E", "A", "V", "E", "R", "S", "T", "O", "L", "D", "N"];

function forgeDemo(state, word) {
  const previous = state.words.length > 0 ? state.words[state.words.length - 1].word : null;
  const shared = previous ? sharedLetters(previous, word) : [];
  const points = scoreWord(word, shared);
  const entry = { word, points: points.total, breakdown: points, shared };
  state.words.push(entry);
  state.allWords.push(entry);
  state.roundScore += points.total;
  state.score += points.total;
  if (!state.bestWord || points.total > state.bestWord.points) {
    state.bestWord = { word, points: points.total };
  }
}

/** Build the state for a screenshot scene, or null for a normal game. */
export function demoState(shot) {
  if (shot === "start") {
    return newGame(); // the how-to screen, as a new player sees it
  }
  if (shot === "play") {
    const state = newGame();
    startRound(state);
    state.loom = [...DEMO_LOOM];
    state.secondsLeft = 37;
    forgeDemo(state, "WEAVE");
    forgeDemo(state, "WOVEN");
    forgeDemo(state, "LOVER");
    state.current = "ROLE";
    state.message = `"LOVER" forged for 11 points. Thread: O V E.`;
    state.messageKind = "ok";
    return state;
  }
  if (shot === "end") {
    const state = newGame();
    state.round = 3;
    startRound(state);
    state.loom = [...DEMO_LOOM];
    state.secondsLeft = 0;
    forgeDemo(state, "WEAVE");
    forgeDemo(state, "WOVEN");
    forgeDemo(state, "LOVER");
    forgeDemo(state, "ROLE");
    forgeDemo(state, "ELVES");
    state.screen = "final";
    state.score = state.roundScore;
    return state;
  }
  return null;
}
