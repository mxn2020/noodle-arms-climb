import raw from "../../config/climb.json";
import { SAVE_VERSION } from "./types";

if (raw.saveVersion !== SAVE_VERSION) {
  throw new Error("save version");
}

export const config = raw;
