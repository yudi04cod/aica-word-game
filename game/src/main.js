// main.js — boots Loomwords: state, rendering, input and the round timer.
// A screenshot query (?shot=start|play|end) shows a fixed demo scene of the
// real game instead of a fresh game; otherwise a new player lands on the
// how-to screen and the timer starts with round one.
import { newGame, startRound, endRound, nextRound, stopTimer, ROUND_SECONDS } from "./state.js";
import { renderAll } from "./render.js";
import { bindInput } from "./input.js";
import { demoState } from "./shots.js";

const root = document.getElementById("app");
const params = new URLSearchParams(window.location.search);
const demo = demoState(params.get("shot"));
let state = demo ?? newGame();

function render() {
  renderAll(state, root);
}

function startTimer() {
  stopTimer(state);
  state.timerId = window.setInterval(() => {
    if (state.screen !== "playing") return;
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      stopTimer(state);
      endRound(state);
    }
    render();
  }, 1000);
}

function handleAction(action) {
  // Mutate the one state object in place (never reassign it): the input
  // handlers bound in bindInput hold this same object, so a fresh game
  // must keep the object and replace its fields.
  if (action === "start") {
    Object.assign(state, newGame());
    startRound(state);
    startTimer();
  } else if (action === "end") {
    stopTimer(state);
    endRound(state);
  } else if (action === "next") {
    nextRound(state);
    if (state.screen === "playing") startTimer();
  } else if (action === "again") {
    Object.assign(state, newGame());
    startRound(state);
    startTimer();
  }
  render();
}

bindInput(state, root, render, handleAction);
render();
