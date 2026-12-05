import { config } from "./config";
import type { Aim, Arm, Hold, RunState } from "./types";

export function shoulderAt(bodyX: number, bodyY: number, arm: Arm): { x: number; y: number } {
  const sign = arm === "left" ? -1 : 1;
  return {
    x: bodyX + sign * config.shoulderX,
    y: bodyY + config.shoulderY,
  };
}

export function shoulderXY(state: RunState, arm: Arm): { x: number; y: number } {
  return shoulderAt(state.x, state.y, arm);
}

export function holdById(state: RunState, id: number | null): Hold | null {
  if (id === null) {
    return null;
  }
  for (const hold of state.holds) {
    if (hold.id === id) {
      return hold;
    }
  }
  return null;
}

export function aimDir(aim: Aim): { x: number; y: number; mag: number } {
  const mag = Math.hypot(aim.x, aim.y);
  if (mag < 0.12) {
    return { x: 0, y: 1, mag: 1 };
  }
  const scale = mag > 1 ? 1 / mag : 1;
  return {
    x: aim.x * scale,
    y: aim.y * scale,
    mag: Math.min(1, mag),
  };
}

export function reachTip(state: RunState, arm: Arm): { x: number; y: number } {
  const shoulder = shoulderXY(state, arm);
  const aim = arm === "left" ? state.leftAim : state.rightAim;
  const dir = aimDir(aim);
  const dist = config.reach * dir.mag;
  return {
    x: shoulder.x + dir.x * dist,
    y: shoulder.y + dir.y * dist,
  };
}

export function handXY(state: RunState, arm: Arm): { x: number; y: number } {
  const id = arm === "left" ? state.leftId : state.rightId;
  const held = holdById(state, id);
  if (held) {
    return { x: held.x, y: held.y };
  }
  return reachTip(state, arm);
}

export function pickHold(state: RunState, arm: Arm): Hold | null {
  const shoulder = shoulderXY(state, arm);
  const tip = reachTip(state, arm);
  let best: Hold | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const hold of state.holds) {
    const reach = Math.hypot(hold.x - shoulder.x, hold.y - shoulder.y);
    if (reach > config.reach) {
      continue;
    }
    const slack = distPointSeg(hold.x, hold.y, shoulder.x, shoulder.y, tip.x, tip.y);
    if (slack > config.grabSlop) {
      continue;
    }
    const toTip = Math.hypot(hold.x - tip.x, hold.y - tip.y);
    if (toTip < bestDist) {
      bestDist = toTip;
      best = hold;
    }
  }
  return best;
}

function distPointSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const ab2 = abx * abx + aby * aby;
  let t = 0;
  if (ab2 > 1e-8) {
    t = (apx * abx + apy * aby) / ab2;
  }
  if (t < 0) {
    t = 0;
  }
  if (t > 1) {
    t = 1;
  }
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  return Math.hypot(px - cx, py - cy);
}
