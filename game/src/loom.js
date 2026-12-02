// loom.js — the letter loom: dealing a round's tiles and checking words
// against them. A loom is 12 tiles. A word is forgeable from a loom when
// every letter it needs appears on the loom at least as often as the word
// uses it. The chain rule is the game's twist: after the first word of a
// round, each new word must share at least one letter with the word before
// it — the shared letters are the thread that holds the round together.
import { WORD_TEXT } from "./words.js";

const LETTER_BAG =
  "AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQ" +
  "RRRRRRSSSSTTTTTTUUUUVVWWXYYZ";
const VOWELS = new Set(["A", "E", "I", "O", "U"]);
export const LOOM_SIZE = 12;

/** Count how often each letter appears in a word or a tile list. */
export function letterCounts(letters) {
  const counts = new Map();
  for (const letter of letters) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  return counts;
}

/** True when the loom's tiles can spell the word (each tile used once). */
export function canForge(word, loom) {
  const need = letterCounts(word);
  const have = letterCounts(loom);
  for (const [letter, count] of need) {
    if ((have.get(letter) ?? 0) < count) return false;
  }
  return true;
}

/** The letters two words share, each once per shared occurrence. */
export function sharedLetters(first, second) {
  const left = letterCounts(first);
  const shared = [];
  for (const letter of second) {
    if ((left.get(letter) ?? 0) > 0) {
      shared.push(letter);
      left.set(letter, left.get(letter) - 1);
    }
  }
  return shared;
}

/** True when the new word keeps the thread: it shares a letter with the last word. */
export function keepsThread(word, previousWord) {
  if (!previousWord) return true;
  return sharedLetters(previousWord, word).length > 0;
}

/** Deal a fresh 12-tile loom with at least 3 vowels. */
export function dealLoom(random = Math.random) {
  for (;;) {
    const loom = [];
    while (loom.length < LOOM_SIZE) {
      loom.push(LETTER_BAG[Math.floor(random() * LETTER_BAG.length)]);
    }
    if (loom.filter((letter) => VOWELS.has(letter)).length >= 3) return loom;
  }
}

const ALL_WORDS = WORD_TEXT.split(" ").filter((w) => w.length >= 3);

/** How many dictionary words a loom can forge — used to reject dull looms. */
export function forgeableCount(loom) {
  const upper = loom.map((letter) => letter.toLowerCase());
  let count = 0;
  for (const word of ALL_WORDS) {
    if (canForge(word, upper)) count += 1;
  }
  return count;
}

/** Deal a loom worth playing: enough forgeable words to build a chain on. */
export function dealPlayableLoom(random = Math.random) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const loom = dealLoom(random);
    if (forgeableCount(loom) >= 25) return loom;
  }
  return dealLoom(random);
}
