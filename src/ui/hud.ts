import { config } from "../sim/config";
import { flagHold } from "../sim/course";
import type { InputState, RunState, SaveBlob } from "../sim/types";

export function mountHud(input: InputState): void {
  const top = must("#top");
  top.replaceChildren();
  top.append(chip("height"), chip("flag"), chip("best"), restartButton(input));
  const hint = document.createElement("p");
  hint.id = "hint";
  hint.textContent = config.texts.hint;
  const keys = document.createElement("p");
  keys.id = "keys";
  keys.textContent = config.texts.keys;
  top.append(hint, keys);
  const result = must("#result");
  result.replaceChildren();
  const title = document.createElement("h2");
  title.id = "result-title";
  title.textContent = config.texts.winTitle;
  const score = document.createElement("p");
  score.id = "result-score";
  const best = document.createElement("p");
  best.id = "result-best";
  const wins = document.createElement("p");
  wins.id = "result-wins";
  const again = document.createElement("button");
  again.type = "button";
  again.id = "again";
  again.textContent = config.texts.again;
  again.addEventListener("click", () => {
    input.restart = true;
  });
  result.append(title, score, best, wins, again);
}

export function paintHud(state: RunState, save: SaveBlob): void {
  const height = must("#height");
  const flag = must("#flag");
  const best = must("#best");
  height.textContent = `${config.texts.height} ${meters(state.y)}`;
  const top = flagHold(state.holds);
  const left = top ? Math.max(0, top.y - state.y) : 0;
  flag.textContent = `${config.texts.flag} ${meters(left)}`;
  best.textContent = `${config.texts.best} ${meters(save.bestHeight)}`;
  const toast = must("#toast");
  const show = state.note.length > 0 && state.t < state.noteUntil && !state.won;
  toast.hidden = !show;
  if (show) {
    toast.textContent = state.note;
  }
  const result = must("#result");
  result.hidden = !state.won;
  if (!state.won) {
    return;
  }
  must("#result-score").textContent = `${config.texts.score} ${meters(state.height)}`;
  must("#result-best").textContent = `${config.texts.best} ${meters(save.bestHeight)}`;
  must("#result-wins").textContent = `${config.texts.wins} ${save.wins}`;
}

function chip(id: string): HTMLSpanElement {
  const node = document.createElement("span");
  node.id = id;
  return node;
}

function restartButton(input: InputState): HTMLButtonElement {
  const node = document.createElement("button");
  node.type = "button";
  node.id = "restart";
  node.className = "alt";
  node.textContent = config.texts.restart;
  node.addEventListener("click", () => {
    input.restart = true;
  });
  return node;
}

function meters(value: number): string {
  return `${value.toFixed(1)} m`;
}

function must(id: string): HTMLElement {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(id);
  }
  return node;
}
