// scoring.js — how a forged word scores.
// One point per letter, two points per letter shared with the previous word
// (the thread bonus), and a five-point Full Weave when a word uses seven or
// more tiles. The breakdown is shown with every word, so the player can see
// exactly why a word scored what it did.
export const FULL_WEAVE_MIN_LENGTH = 7;
export const FULL_WEAVE_BONUS = 5;
export const THREAD_POINTS_PER_LETTER = 2;

/**
 * Score one word. `shared` is the list of letters it shares with the
 * previous word (empty for the first word of a round).
 */
export function scoreWord(word, shared) {
  const letters = word.length;
  const thread = shared.length * THREAD_POINTS_PER_LETTER;
  const weave = letters >= FULL_WEAVE_MIN_LENGTH ? FULL_WEAVE_BONUS : 0;
  return { letters, thread, weave, total: letters + thread + weave };
}

/** A short human-readable breakdown, e.g. "5 letters + 4 thread + 5 weave". */
export function scoreBreakdown(score) {
  const parts = [`${score.letters} letters`];
  if (score.thread > 0) parts.push(`+${score.thread} thread`);
  if (score.weave > 0) parts.push(`+${score.weave} weave`);
  return parts.join(" ");
}
