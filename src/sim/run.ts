import { auditCourse, buildHolds } from "./course";
import { config } from "./config";
import type { RunState } from "./types";

export function createRun(): RunState {
  const holds = buildHolds();
  const problem = auditCourse(holds);
  if (problem) {
    throw new Error(problem);
  }
  return blank(holds);
}

export function resetRun(state: RunState): void {
  const next = blank(state.holds);
  state.x = next.x;
  state.y = next.y;
  state.vy = next.vy;
  state.slip = next.slip;
  state.height = next.height;
  state.won = next.won;
  state.leftId = next.leftId;
  state.rightId = next.rightId;
  state.leftAim.x = 0;
  state.leftAim.y = 0;
  state.rightAim.x = 0;
  state.rightAim.y = 0;
  state.t = 0;
  state.note = "";
  state.noteUntil = 0;
}

function blank(holds: RunState["holds"]): RunState {
  return {
    x: config.spawnX,
    y: config.floorY,
    vy: 0,
    slip: 0,
    height: config.floorY,
    won: false,
    holds,
    leftId: null,
    rightId: null,
    leftAim: { x: 0, y: 0 },
    rightAim: { x: 0, y: 0 },
    t: 0,
    note: "",
    noteUntil: 0,
  };
}
