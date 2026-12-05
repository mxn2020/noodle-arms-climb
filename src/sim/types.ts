export const SAVE_VERSION = 1;

export type Arm = "left" | "right";

export interface Hold {
  id: number;
  x: number;
  y: number;
  flag: boolean;
}

export interface Aim {
  x: number;
  y: number;
}

export interface RunState {
  x: number;
  y: number;
  vy: number;
  slip: number;
  height: number;
  won: boolean;
  holds: Hold[];
  leftId: number | null;
  rightId: number | null;
  leftAim: Aim;
  rightAim: Aim;
  t: number;
  note: string;
  noteUntil: number;
}

export interface SaveBlob {
  version: number;
  bestHeight: number;
  wins: number;
}

export interface InputState {
  leftAim: Aim;
  rightAim: Aim;
  leftEdge: boolean;
  rightEdge: boolean;
  restart: boolean;
}

export interface StepResult {
  grabbed: boolean;
  missed: boolean;
  won: boolean;
}
