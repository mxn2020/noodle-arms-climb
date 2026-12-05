import { nullAds } from "./ads/nullAds";
import { blip, suspend, unlock } from "./audio/tones";
import { localPlatform } from "./platform/localPlatform";
import { applyAim, stepClimb } from "./sim/climb";
import { config } from "./sim/config";
import { createRun, resetRun } from "./sim/run";
import { loadSave, saveGame } from "./sim/save";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput, sampleInput } from "./ui/input";
import { makeView } from "./view/boot";
import { paintWorld, resize } from "./view/scene";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const platform = localPlatform();
const save = loadSave();
const state = createRun();
const input = bindInput();
const view = makeView(canvas, state.holds);
mountHud(input);

let last = performance.now();
let savedAt = 0;
let dirty = false;

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  sampleInput(input);
  if (input.restart) {
    input.restart = false;
    input.leftEdge = false;
    input.rightEdge = false;
    resetRun(state);
  }
  applyAim(state, input);
  if (!state.won && !document.hidden) {
    const outcome = stepClimb(state, input, dt);
    if (outcome.grabbed) {
      blip(640, 70);
    }
    if (outcome.missed) {
      blip(170, 140);
    }
    if (outcome.won) {
      blip(880, 240);
      save.wins += 1;
      dirty = true;
      void ads.showMidgame("clear");
    }
    if (state.height > save.bestHeight) {
      save.bestHeight = state.height;
      dirty = true;
    }
    if (dirty && now - savedAt > 800) {
      savedAt = now;
      dirty = false;
      saveGame(save);
    }
  }
  resize(view);
  paintWorld(view, state);
  paintHud(state, save);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => resize(view));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveGame(save);
    dirty = false;
    suspend();
  } else {
    unlock();
    last = performance.now();
  }
});
window.addEventListener("pagehide", () => saveGame(save));

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    state.note = config.texts.paused;
    state.noteUntil = state.t + 2;
    suspend();
  }
});

requestAnimationFrame(frame);
