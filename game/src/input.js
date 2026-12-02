// input.js — keyboard and mouse input for Loomwords.
// Letters type, Enter forges, Backspace undoes one letter, Escape clears.
// Clicking a loom tile adds its letter; clicking a used tile does nothing.
// All input flows through the same two actions (typeLetter / forge), so the
// keyboard and the mouse can never disagree about the game.
import { forgeWord, MAX_WORD_LENGTH } from "./state.js";
import { letterCounts } from "./loom.js";

/** Append one letter to the word being typed, if a tile is still free. */
export function typeLetter(state, letter) {
  const upper = letter.toUpperCase();
  if (!/^[A-Z]$/.test(upper)) return false;
  if (state.current.length >= MAX_WORD_LENGTH) return false;
  const used = letterCounts(state.current);
  const onLoom = state.loom.filter((tile) => tile === upper).length;
  if ((used.get(upper) ?? 0) >= onLoom) return false;
  state.current += upper;
  return true;
}

/** Remove the last typed letter. */
export function undoLetter(state) {
  state.current = state.current.slice(0, -1);
}

/** Wire the page's keyboard and the buttons render.js draws. */
export function bindInput(state, root, render, onRoundEnd, onTick) {
  root.addEventListener("click", (event) => {
    const tile = event.target.closest("[data-tile]");
    if (tile) {
      const letter = state.loom[Number(tile.dataset.tile)];
      if (letter && typeLetter(state, letter)) render();
      return;
    }
    const id = event.target.id;
    if (id === "start-btn") {
      onRoundEnd("start");
    } else if (id === "forge-btn") {
      if (state.current.length > 0) {
        forgeWord(state, state.current);
        render();
      }
    } else if (id === "clear-btn") {
      state.current = "";
      render();
    } else if (id === "help-btn") {
      state.screen = "howto";
      render();
    } else if (id === "end-btn") {
      onRoundEnd("end");
    } else if (id === "next-btn") {
      onRoundEnd("next");
    } else if (id === "again-btn") {
      onRoundEnd("again");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (state.screen !== "playing") {
      if (event.key === "Enter" && (state.screen === "howto" || state.screen === "roundEnd" || state.screen === "final")) {
        onRoundEnd(state.screen === "howto" ? "start" : state.screen === "roundEnd" ? "next" : "again");
      }
      return;
    }
    if (event.key === "Enter") {
      if (state.current.length > 0) {
        forgeWord(state, state.current);
        render();
      }
    } else if (event.key === "Backspace") {
      undoLetter(state);
      render();
    } else if (event.key === "Escape") {
      state.current = "";
      render();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (typeLetter(state, event.key)) render();
    }
    if (onTick) onTick(event);
  });
}
