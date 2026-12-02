// state.js — the game's state: screens, rounds, timer and forged words.
// One game is 3 rounds of 60 seconds. Each round deals a fresh loom; the
// player forges words from it, chained by a shared letter. The state holds
// everything render.js needs and nothing it does not.
import { dealPlayableLoom } from "./loom.js";
import { scoreWord } from "./scoring.js";
import { isKnownWord } from "./words.js";
import { canForge, keepsThread, sharedLetters } from "./loom.js";

export const ROUNDS = 3;
export const ROUND_SECONDS = 60;
export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 7;

export function newGame() {
  return {
    screen: "howto", // howto | playing | roundEnd | final
    round: 1,
    loom: [],
    secondsLeft: ROUND_SECONDS,
    score: 0,
    roundScore: 0,
    words: [], // { word, points, breakdown, shared } for this round
    allWords: [], // every forged word across rounds, for the final screen
    bestWord: null, // { word, points }
    message: "",
    messageKind: "", // ok | error | info
    current: "",
    timerId: null,
  };
}

/** Start a round: deal a loom and clear the round's words. */
export function startRound(state, random = Math.random) {
  state.loom = dealPlayableLoom(random);
  state.words = [];
  state.roundScore = 0;
  state.secondsLeft = ROUND_SECONDS;
  state.current = "";
  state.message = "Forge your first word — any word from the loom.";
  state.messageKind = "info";
  state.screen = "playing";
}

/** Validate a typed word and say why it fails, or null when it passes. */
export function rejectReason(state, word) {
  const upper = word.toUpperCase();
  if (upper.length < MIN_WORD_LENGTH) return "Too short — words need 3 letters or more.";
  if (upper.length > MAX_WORD_LENGTH) return "Too long — 7 letters at most.";
  if (!isKnownWord(upper)) return `"${upper}" is not in the loom's wordbook.`;
  if (!canForge(upper, state.loom)) return "Those letters are not on the loom.";
  if (state.words.some((entry) => entry.word === upper)) return "Already forged this round.";
  const previous = state.words.length > 0 ? state.words[state.words.length - 1].word : null;
  if (!keepsThread(upper, previous)) {
    return `Breaks the thread — share a letter with "${previous}".`;
  }
  return null;
}

/** Forge the typed word: score it, record it, and clear the input. */
export function forgeWord(state, word) {
  const upper = word.toUpperCase();
  const reason = rejectReason(state, upper);
  if (reason) {
    state.message = reason;
    state.messageKind = "error";
    return false;
  }
  const previous = state.words.length > 0 ? state.words[state.words.length - 1].word : null;
  const shared = previous ? sharedLetters(previous, upper) : [];
  const points = scoreWord(upper, shared);
  const entry = { word: upper, points: points.total, breakdown: points, shared };
  state.words.push(entry);
  state.allWords.push(entry);
  state.roundScore += points.total;
  state.score += points.total;
  if (!state.bestWord || points.total > state.bestWord.points) {
    state.bestWord = { word: upper, points: points.total };
  }
  const threadNote = shared.length > 0 ? ` Thread: ${shared.join(" ")}.` : "";
  state.message = `"${upper}" forged for ${points.total} points.${threadNote}`;
  state.messageKind = "ok";
  state.current = "";
  return true;
}

/** End the current round and move to its summary screen. */
export function endRound(state) {
  state.screen = "roundEnd";
  state.current = "";
  state.message = "";
}

/** Move on: next round, or the final screen after round 3. */
export function nextRound(state, random = Math.random) {
  if (state.round >= ROUNDS) {
    state.screen = "final";
    return;
  }
  state.round += 1;
  startRound(state, random);
}

/** Stop the ticking timer (called when leaving the playing screen). */
export function stopTimer(state) {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}
