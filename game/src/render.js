// render.js — draws every screen of Loomwords into the page.
// The page holds one static shell (index.html); this module rebuilds the
// dynamic regions from the state after every move, so what the player sees
// is always exactly what the state says.
import { ROUND_SECONDS, ROUNDS } from "./state.js";
import { letterCounts } from "./loom.js";

function tileButton(letter, index, used) {
  return (
    `<button class="tile${used ? " used" : ""}" data-tile="${index}" ` +
    `aria-label="letter ${letter}">${letter}</button>`
  );
}

function loomHtml(state) {
  const usedCounts = letterCounts(state.current);
  const seen = new Map();
  return state.loom
    .map((letter, index) => {
      const n = (seen.get(letter) ?? 0) + 1;
      seen.set(letter, n);
      const used = (usedCounts.get(letter) ?? 0) >= n;
      return tileButton(letter, index, used);
    })
    .join("");
}

function wordsHtml(state) {
  if (state.words.length === 0) {
    return `<li class="empty">No words yet — forge the first one from the loom.</li>`;
  }
  return state.words
    .map((entry) => {
      const thread = entry.shared.length > 0 ? ` · thread ${entry.shared.join("")}` : "";
      return `<li><strong>${entry.word}</strong><span>${entry.points} pts${thread}</span></li>`;
    })
    .join("");
}

function timerClass(secondsLeft) {
  if (secondsLeft <= 10) return "timer danger";
  if (secondsLeft <= 20) return "timer warn";
  return "timer";
}

/** Rebuild the whole visible screen from the state. */
export function renderAll(state, root) {
  const header = `
    <header class="topbar">
      <div class="brand">🧵 LOOMWORDS</div>
      <div class="stats">
        <span>Round <strong>${state.round} / ${ROUNDS}</strong></span>
        <span>Score <strong>${state.score}</strong></span>
        <span class="${timerClass(state.secondsLeft)}">⏱ ${state.secondsLeft}s</span>
      </div>
    </header>
    <div class="timebar"><div style="width:${(state.secondsLeft / ROUND_SECONDS) * 100}%"></div></div>`;

  if (state.screen === "howto") {
    root.innerHTML = `${header}
    <main class="screen howto">
      <h1>LOOMWORDS</h1>
      <p class="tagline">Forge words from one shared loom — and never drop the thread.</p>
      <section class="panel twist">
        <h2>✦ The twist: the thread</h2>
        <p>Every word after the first must share at least one letter with the
        word before it. Shared letters pay <strong>+2 points each</strong>, so the
        best plays weave long words through the letters you already used.</p>
      </section>
      <section class="panel">
        <h2>How to play</h2>
        <ol>
          <li><strong>3 rounds, 60 seconds each.</strong> Each round deals a fresh loom of 12 letter tiles.</li>
          <li><strong>Forge words</strong> of 3–7 letters from the loom — each tile once per word.</li>
          <li><strong>Keep the thread:</strong> after your first word, every new word must share a letter with the last one.</li>
          <li><strong>Score:</strong> 1 point per letter, +2 per shared letter, +5 for a 7-letter Full Weave.</li>
          <li><strong>No repeats</strong> in a round. The best word and the longest thread win the round.</li>
        </ol>
      </section>
      <section class="panel controls">
        <h2>Controls</h2>
        <p><kbd>A</kbd>–<kbd>Z</kbd> type a letter &nbsp;·&nbsp; <kbd>Enter</kbd> forge the word &nbsp;·&nbsp;
        <kbd>Backspace</kbd> undo a letter &nbsp;·&nbsp; <kbd>Esc</kbd> clear &nbsp;·&nbsp; mouse: click the tiles.</p>
      </section>
      <button class="big" id="start-btn">▶ Start weaving</button>
      <p class="foot">A small original word game. No account, no network — just you and the loom.</p>
    </main>`;
    return;
  }

  if (state.screen === "playing") {
    const previous = state.words.length > 0 ? state.words[state.words.length - 1].word : null;
    const hint = previous
      ? `Thread: your next word must share a letter with “${previous}”.`
      : "First word of the round — any word from the loom.";
    root.innerHTML = `${header}
    <main class="screen playing">
      <section class="loom-wrap">
        <h2>The loom — round ${state.round}</h2>
        <div class="loom" id="loom">${loomHtml(state)}</div>
        <p class="hint">${hint}</p>
      </section>
      <section class="forge-wrap">
        <div class="current" id="current-word">${state.current || "&nbsp;"}</div>
        <div class="forge-row">
          <button class="action" id="forge-btn">Forge ⏎</button>
          <button class="action ghost" id="clear-btn">Clear</button>
          <button class="action ghost" id="help-btn">How to play</button>
          <button class="action ghost" id="end-btn">End round</button>
        </div>
        <p class="message ${state.messageKind}" id="message">${state.message}</p>
      </section>
      <section class="words-wrap">
        <h2>Forged this round <span class="round-score">${state.roundScore} pts</span></h2>
        <ul class="words" id="words">${wordsHtml(state)}</ul>
      </section>
    </main>`;
    return;
  }

  if (state.screen === "roundEnd") {
    const best = state.bestWord ? `${state.bestWord.word} (${state.bestWord.points} pts)` : "—";
    root.innerHTML = `${header}
    <main class="screen summary">
      <h1>Round ${state.round} woven!</h1>
      <p class="tagline">You forged <strong>${state.words.length} word${state.words.length === 1 ? "" : "s"}</strong> for
      <strong>${state.roundScore} points</strong> this round. Total score: <strong>${state.score}</strong>.</p>
      <section class="panel">
        <h2>Your words</h2>
        <ul class="words">${wordsHtml(state)}</ul>
        <p class="best">Best word so far: <strong>${best}</strong></p>
      </section>
      <button class="big" id="next-btn">${state.round >= ROUNDS ? "See the final tally →" : `▶ Round ${state.round + 1}`}</button>
    </main>`;
    return;
  }

  // final screen
  const top = [...state.allWords].sort((a, b) => b.points - a.points).slice(0, 5);
  root.innerHTML = `${header}
    <main class="screen summary">
      <h1>🧵 The weaving is done!</h1>
      <p class="tagline">Final score: <strong class="final-score">${state.score} points</strong> across
      ${state.allWords.length} forged words in ${ROUNDS} rounds.</p>
      <section class="panel">
        <h2>Your finest weaves</h2>
        <ul class="words">${top.map((e) => `<li><strong>${e.word}</strong><span>${e.points} pts</span></li>`).join("") || `<li class="empty">No words forged.</li>`}</ul>
        <p class="best">Best word: <strong>${state.bestWord ? `${state.bestWord.word} (${state.bestWord.points} pts)` : "—"}</strong></p>
      </section>
      <button class="big" id="again-btn">↻ Weave again</button>
      <p class="foot">Tip for next time: long words that share two or three letters with the last word pay the most.</p>
    </main>`;
}
