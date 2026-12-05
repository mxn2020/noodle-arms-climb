import { shoulderAt } from "./arms";
import { config } from "./config";
import type { Arm, Hold } from "./types";

export function buildHolds(): Hold[] {
  const holds: Hold[] = [];
  const rand = mulberry32(config.seed);
  const total = config.holdCount;
  for (let id = 0; id < total - 1; id += 1) {
    if (id === 0) {
      holds.push({ id, x: -config.shoulderX, y: config.starterY, flag: false });
      continue;
    }
    if (id === 1) {
      holds.push({ id, x: config.shoulderX, y: config.starterY, flag: false });
      continue;
    }
    const prev = holds[id - 1];
    if (!prev) {
      break;
    }
    holds.push(placeNext(prev, id, rand));
  }
  const anchor = holds[holds.length - 1];
  if (!anchor) {
    return holds;
  }
  holds.push(placeFlag(anchor, holds.length));
  return holds;
}

export function flagHold(holds: Hold[]): Hold | null {
  for (const hold of holds) {
    if (hold.flag) {
      return hold;
    }
  }
  return null;
}

export function auditCourse(holds: Hold[]): string | null {
  const left = holds[0];
  const right = holds[1];
  if (!left || !right) {
    return "missing starters";
  }
  if (!armReaches(config.spawnX, config.floorY, "left", left.x, left.y)) {
    return "left starter";
  }
  if (!armReaches(config.spawnX, config.floorY, "right", right.x, right.y)) {
    return "right starter";
  }
  for (let id = 2; id < holds.length; id += 1) {
    const prev = holds[id - 1];
    const hold = holds[id];
    if (!prev || !hold) {
      return "gap";
    }
    const body = hangBody(prev);
    const ok = hold.flag
      ? armReaches(body.x, body.y, "left", hold.x, hold.y) || armReaches(body.x, body.y, "right", hold.x, hold.y)
      : armReaches(body.x, body.y, sideArm(id), hold.x, hold.y);
    if (!ok) {
      return `hold ${id}`;
    }
  }
  if (!flagHold(holds)) {
    return "flag";
  }
  return null;
}

function placeNext(prev: Hold, id: number, rand: () => number): Hold {
  const arm = sideArm(id);
  const sign = arm === "left" ? -1 : 1;
  let step = config.stepY * (0.9 + rand() * 0.16);
  let xMag = config.spread * (0.72 + rand() * 0.36);
  for (let guard = 0; guard < 10; guard += 1) {
    const x = sign * xMag;
    const y = prev.y + step;
    if (reachableFromHang(prev, arm, x, y)) {
      return { id, x, y, flag: false };
    }
    xMag *= 0.82;
    step *= 0.9;
  }
  const body = hangBody(prev);
  const shoulder = shoulderAt(body.x, body.y, arm);
  return {
    id,
    x: shoulder.x,
    y: shoulder.y + config.fallbackReach,
    flag: false,
  };
}

function placeFlag(prev: Hold, id: number): Hold {
  const body = hangBody(prev);
  let step = config.stepY;
  for (let guard = 0; guard < 10; guard += 1) {
    const y = prev.y + step;
    const leftOk = armReaches(body.x, body.y, "left", 0, y);
    const rightOk = armReaches(body.x, body.y, "right", 0, y);
    if (leftOk || rightOk) {
      return { id, x: 0, y, flag: true };
    }
    step *= 0.88;
  }
  return {
    id,
    x: body.x,
    y: body.y + config.shoulderY + config.fallbackReach,
    flag: true,
  };
}

function hangBody(hold: Hold): { x: number; y: number } {
  const arm = hold.flag ? "right" : sideArm(hold.id);
  const sign = arm === "left" ? -1 : 1;
  return {
    x: hold.x - sign * config.shoulderX,
    y: hold.y - config.hangDrop,
  };
}

function reachableFromHang(prev: Hold, arm: Arm, x: number, y: number): boolean {
  const body = hangBody(prev);
  return armReaches(body.x, body.y, arm, x, y);
}

function armReaches(bodyX: number, bodyY: number, arm: Arm, x: number, y: number): boolean {
  const shoulder = shoulderAt(bodyX, bodyY, arm);
  return Math.hypot(x - shoulder.x, y - shoulder.y) <= config.reach - 0.05;
}

function sideArm(id: number): Arm {
  return id % 2 === 0 ? "left" : "right";
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
