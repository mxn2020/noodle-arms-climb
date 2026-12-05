import { config } from "./config";
import type { SaveBlob } from "./types";

const KEY = "noodle-arms-climb";

export function loadSave(): SaveBlob {
  const found = read();
  if (found) {
    return found;
  }
  return { version: config.saveVersion, bestHeight: 0, wins: 0 };
}

export function saveGame(blob: SaveBlob): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(blob));
  } catch {
    return;
  }
}

function read(): SaveBlob | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveBlob>;
    return migrate(data);
  } catch {
    return null;
  }
}

function migrate(data: Partial<SaveBlob>): SaveBlob | null {
  if (data.version !== config.saveVersion) {
    return null;
  }
  if (typeof data.bestHeight !== "number" || typeof data.wins !== "number") {
    return null;
  }
  if (!Number.isFinite(data.bestHeight) || !Number.isFinite(data.wins)) {
    return null;
  }
  return {
    version: config.saveVersion,
    bestHeight: Math.max(0, data.bestHeight),
    wins: Math.max(0, Math.floor(data.wins)),
  };
}
