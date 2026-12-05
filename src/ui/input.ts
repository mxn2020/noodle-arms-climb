import { unlock } from "../audio/tones";
import { config } from "../sim/config";
import type { Aim, InputState } from "../sim/types";
import { bindStick, type Stick } from "./sticks";

const BLOCK = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyQ", "KeyE"]);

export function bindInput(): InputState {
  const input: InputState = {
    leftAim: { x: 0, y: 0 },
    rightAim: { x: 0, y: 0 },
    leftEdge: false,
    rightEdge: false,
    restart: false,
  };
  const keys = new Set<string>();
  let pendingLeft = false;
  let pendingRight = false;
  let flickLeft: Aim | null = null;
  let flickRight: Aim | null = null;
  const leftStick = bindStick("#stick-left", (x, y) => {
    unlock();
    flickLeft = { x, y };
    pendingLeft = true;
  });
  const rightStick = bindStick("#stick-right", (x, y) => {
    unlock();
    flickRight = { x, y };
    pendingRight = true;
  });
  bindPress("#grab-left", () => {
    unlock();
    pendingLeft = true;
  });
  bindPress("#grab-right", () => {
    unlock();
    pendingRight = true;
  });
  const onKeyDown = (event: KeyboardEvent): void => {
    if (BLOCK.has(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
    if (event.repeat) {
      return;
    }
    unlock();
    if (event.code === "KeyQ") {
      pendingLeft = true;
    }
    if (event.code === "KeyE") {
      pendingRight = true;
    }
    if (event.code === "KeyR") {
      input.restart = true;
    }
  };
  const onKeyUp = (event: KeyboardEvent): void => {
    keys.delete(event.code);
  };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => {
    keys.clear();
  });
  input.leftAim = { x: 0, y: 0 };
  return attach(input, keys, leftStick, rightStick, () => {
    const edges = { left: pendingLeft, right: pendingRight, flickLeft, flickRight };
    pendingLeft = false;
    pendingRight = false;
    flickLeft = null;
    flickRight = null;
    return edges;
  });
}

function attach(
  input: InputState,
  keys: Set<string>,
  leftStick: Stick,
  rightStick: Stick,
  take: () => { left: boolean; right: boolean; flickLeft: Aim | null; flickRight: Aim | null },
): InputState {
  const sample = (): void => {
    const edges = take();
    const leftKey = axis(keys, "KeyA", "KeyD", "KeyS", "KeyW");
    const rightKey = axis(keys, "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp");
    const left = choose(leftKey, leftStick, edges.flickLeft);
    const right = choose(rightKey, rightStick, edges.flickRight);
    input.leftAim.x = left.x;
    input.leftAim.y = left.y;
    input.rightAim.x = right.x;
    input.rightAim.y = right.y;
    input.leftEdge = edges.left;
    input.rightEdge = edges.right;
  };
  Object.defineProperty(input, "sample", { value: sample });
  return input;
}

export function sampleInput(input: InputState): void {
  const fn = (input as InputState & { sample?: () => void }).sample;
  if (fn) {
    fn();
  }
}

function choose(key: Aim, stick: Stick, flick: Aim | null): Aim {
  if (flick) {
    return flick;
  }
  if (key.x !== 0 || key.y !== 0) {
    return key;
  }
  return { x: stick.x, y: stick.y };
}

function axis(keys: Set<string>, negX: string, posX: string, negY: string, posY: string): Aim {
  let x = 0;
  let y = 0;
  if (keys.has(negX)) {
    x -= 1;
  }
  if (keys.has(posX)) {
    x += 1;
  }
  if (keys.has(negY)) {
    y -= 1;
  }
  if (keys.has(posY)) {
    y += 1;
  }
  const mag = Math.hypot(x, y);
  if (mag < 1e-4) {
    return { x: 0, y: 0 };
  }
  return { x: x / mag, y: y / mag };
}

function bindPress(id: string, fn: () => void): void {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(id);
  }
  node.textContent = config.texts.grab;
  node.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    fn();
  });
}
