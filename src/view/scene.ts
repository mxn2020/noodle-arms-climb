import * as THREE from "three";
import { handXY, pickHold, reachTip, shoulderXY } from "../sim/arms";
import { config } from "../sim/config";
import type { Arm, RunState } from "../sim/types";
import { applyYaw } from "./frame";

export interface View {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  actor: THREE.Group;
  left: THREE.Mesh[];
  right: THREE.Mesh[];
  holds: THREE.Mesh[];
  leftRing: THREE.Mesh;
  rightRing: THREE.Mesh;
  width: number;
  height: number;
}

export function resize(view: View): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width === view.width && height === view.height) {
    return;
  }
  view.width = width;
  view.height = height;
  view.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  view.renderer.setSize(width, height, false);
  view.camera.aspect = width / Math.max(height, 1);
  view.camera.updateProjectionMatrix();
}

export function paintWorld(view: View, state: RunState): void {
  view.actor.position.set(state.x, state.y, config.bodyZ);
  applyYaw(view.actor, 0);
  paintArm(view.left, state, "left");
  paintArm(view.right, state, "right");
  paintRing(view.leftRing, state, "left");
  paintRing(view.rightRing, state, "right");
  paintHolds(view, state);
  const camX = state.x * 0.2;
  const camY = state.y + config.cameraLift;
  view.camera.position.set(camX, camY, config.cameraZ);
  view.camera.lookAt(camX, state.y + config.lookLift, 0);
  view.renderer.render(view.scene, view.camera);
}

function paintArm(nodes: THREE.Mesh[], state: RunState, arm: Arm): void {
  const shoulder = shoulderXY(state, arm);
  const hand = handXY(state, arm);
  const count = nodes.length;
  for (let i = 0; i < count; i += 1) {
    const mesh = nodes[i];
    if (!mesh) {
      continue;
    }
    const t = count <= 1 ? 1 : i / (count - 1);
    const bow = 4 * t * (1 - t) * 0.22;
    mesh.position.set(
      shoulder.x + (hand.x - shoulder.x) * t,
      shoulder.y + (hand.y - shoulder.y) * t,
      config.bodyZ + (config.handZ - config.bodyZ) * t + bow,
    );
  }
}

function paintRing(ring: THREE.Mesh, state: RunState, arm: Arm): void {
  const tip = reachTip(state, arm);
  ring.position.set(tip.x, tip.y, config.handZ + 0.08);
}

function paintHolds(view: View, state: RunState): void {
  const left = pickHold(state, "left");
  const right = pickHold(state, "right");
  for (let i = 0; i < view.holds.length; i += 1) {
    const mesh = view.holds[i];
    const hold = state.holds[i];
    if (!mesh || !hold) {
      continue;
    }
    const mat = mesh.material;
    if (!(mat instanceof THREE.MeshLambertMaterial)) {
      continue;
    }
    let color = hold.flag ? config.palette.flag : config.palette.hold;
    if (left && left.id === hold.id) {
      color = config.palette.left;
    }
    if (right && right.id === hold.id) {
      color = config.palette.right;
    }
    mat.color.set(color);
  }
}
