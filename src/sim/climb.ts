import { holdById, pickHold, shoulderXY } from "./arms";
import { config } from "./config";
import { flagHold } from "./course";
import type { Arm, Hold, InputState, RunState, StepResult } from "./types";

interface Grip {
  arm: Arm;
  hold: Hold;
}

export function applyAim(state: RunState, input: InputState): void {
  state.leftAim.x = input.leftAim.x;
  state.leftAim.y = input.leftAim.y;
  state.rightAim.x = input.rightAim.x;
  state.rightAim.y = input.rightAim.y;
}

export function stepClimb(state: RunState, input: InputState, dt: number): StepResult {
  const result: StepResult = { grabbed: false, missed: false, won: false };
  state.t += dt;
  if (input.leftEdge) {
    resolveGrab(state, "left", result);
  }
  if (input.rightEdge) {
    resolveGrab(state, "right", result);
  }
  integrate(state, dt);
  state.height = Math.max(state.height, state.y);
  if (holdingFlag(state)) {
    finish(state, result);
  }
  return result;
}

function resolveGrab(state: RunState, arm: Arm, result: StepResult): void {
  const hit = pickHold(state, arm);
  if (hit) {
    if (arm === "left") {
      state.leftId = hit.id;
    } else {
      state.rightId = hit.id;
    }
    result.grabbed = true;
    state.slip = 0;
    return;
  }
  if (arm === "left") {
    state.leftId = null;
  } else {
    state.rightId = null;
  }
  result.missed = true;
  state.slip = config.missTime;
  state.note = config.texts.slipped;
  state.noteUntil = state.t + 1.1;
}

function integrate(state: RunState, dt: number): void {
  const target = targetOf(state);
  if (!target) {
    if (state.slip > 0) {
      state.vy = Math.min(state.vy, -config.missDrop);
      state.slip = 0;
    }
    state.vy -= config.gravity * dt;
    if (state.vy < -config.terminal) {
      state.vy = -config.terminal;
    }
    state.y += state.vy * dt;
  } else {
    const k = 1 - Math.exp(-config.climbRate * dt);
    state.x += (target.x - state.x) * k;
    state.y += (target.y - state.y) * k;
    state.vy = 0;
    if (state.slip > 0) {
      state.slip -= dt;
    }
  }
  retractSupport(state);
  if (state.y < config.floorY) {
    state.y = config.floorY;
    state.vy = 0;
  }
  popLoose(state);
}

function finish(state: RunState, result: StepResult): void {
  state.slip = 0;
  const target = targetOf(state);
  if (target) {
    state.x = target.x;
    state.y = Math.max(config.floorY, target.y);
  }
  popLoose(state);
  state.vy = 0;
  state.won = true;
  state.height = Math.max(state.height, state.y);
  const flag = flagHold(state.holds);
  if (flag) {
    state.height = Math.max(state.height, flag.y);
  }
  state.note = "";
  result.won = true;
}

function targetOf(state: RunState): { x: number; y: number } | null {
  const grip = bestGrip(state);
  if (!grip) {
    return null;
  }
  const sign = grip.arm === "left" ? -1 : 1;
  let y = grip.hold.y - config.hangDrop;
  if (state.slip > 0) {
    y -= config.slipExtra;
  }
  return {
    x: grip.hold.x - sign * config.shoulderX,
    y,
  };
}

function retractSupport(state: RunState): void {
  const grip = bestGrip(state);
  if (!grip) {
    return;
  }
  for (let pass = 0; pass < 2; pass += 1) {
    const shoulder = shoulderXY(state, grip.arm);
    const dx = grip.hold.x - shoulder.x;
    const dy = grip.hold.y - shoulder.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= config.reach || dist < 1e-4) {
      return;
    }
    const push = dist - config.reach;
    state.x += (dx / dist) * push;
    state.y += (dy / dist) * push;
  }
}

function popLoose(state: RunState): void {
  popArm(state, "left");
  popArm(state, "right");
}

function popArm(state: RunState, arm: Arm): void {
  const id = arm === "left" ? state.leftId : state.rightId;
  const hold = holdById(state, id);
  if (!hold) {
    return;
  }
  const shoulder = shoulderXY(state, arm);
  const dist = Math.hypot(hold.x - shoulder.x, hold.y - shoulder.y);
  if (dist <= config.reach + 0.02) {
    return;
  }
  if (arm === "left") {
    state.leftId = null;
  } else {
    state.rightId = null;
  }
}

function bestGrip(state: RunState): Grip | null {
  const left = holdById(state, state.leftId);
  const right = holdById(state, state.rightId);
  let grip: Grip | null = null;
  if (left) {
    grip = { arm: "left", hold: left };
  }
  if (right && (!grip || right.y > grip.hold.y)) {
    grip = { arm: "right", hold: right };
  }
  return grip;
}

function holdingFlag(state: RunState): boolean {
  const left = holdById(state, state.leftId);
  const right = holdById(state, state.rightId);
  if (left && left.flag) {
    return true;
  }
  if (right && right.flag) {
    return true;
  }
  return false;
}
