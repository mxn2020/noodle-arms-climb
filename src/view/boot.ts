import * as THREE from "three";
import { config } from "../sim/config";
import { flagHold } from "../sim/course";
import type { Hold } from "../sim/types";
import { makeActor } from "./actor";
import { hex } from "./color";
import { assertFrame } from "./frame";
import type { View } from "./scene";

export function makeView(canvas: HTMLCanvasElement, holds: Hold[]): View {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex(config.palette.sky));
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
  camera.position.set(0, config.cameraLift, config.cameraZ);
  camera.lookAt(0, config.lookLift, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.82));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(2.5, 8, 6);
  scene.add(sun);
  addWall(scene, holds);
  const actor = makeActor(scene);
  const holdMeshes = addHolds(scene, holds);
  addFlag(scene, holds);
  const leftRing = ring(config.palette.left);
  const rightRing = ring(config.palette.right);
  scene.add(leftRing);
  scene.add(rightRing);
  assertFrame();
  return {
    renderer,
    scene,
    camera,
    actor: actor.group,
    left: actor.left,
    right: actor.right,
    holds: holdMeshes,
    leftRing,
    rightRing,
    width: 0,
    height: 0,
  };
}

// Flag cloth, pole, wall, and ground are decorative. Hold spheres are the only grab points.
function addWall(scene: THREE.Scene, holds: Hold[]): void {
  const flag = flagHold(holds);
  const rise = Math.max(config.wallHeight, (flag ? flag.y : 0) + 2);
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, rise, 0.5),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.wall) }),
  );
  wall.position.set(0, rise / 2, -0.35);
  scene.add(wall);
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.4, 6),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.ground) }),
  );
  ground.position.set(0, -0.2, 1);
  scene.add(ground);
}

function addHolds(scene: THREE.Scene, holds: Hold[]): THREE.Mesh[] {
  const geo = new THREE.SphereGeometry(0.16, 12, 10);
  const meshes: THREE.Mesh[] = [];
  for (const hold of holds) {
    const color = hold.flag ? config.palette.flag : config.palette.hold;
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshLambertMaterial({ color: hex(color) }),
    );
    mesh.position.set(hold.x, hold.y, config.holdZ);
    if (hold.flag) {
      mesh.scale.setScalar(1.3);
    }
    scene.add(mesh);
    meshes.push(mesh);
  }
  return meshes;
}

function addFlag(scene: THREE.Scene, holds: Hold[]): void {
  const flag = flagHold(holds);
  if (!flag) {
    return;
  }
  const pole = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.5, 0.08),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.pole) }),
  );
  pole.position.set(flag.x, flag.y + 0.75, config.holdZ);
  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.34, 0.06),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.cloth) }),
  );
  cloth.position.set(flag.x + 0.32, flag.y + 1.2, config.holdZ);
  scene.add(pole);
  scene.add(cloth);
}

function ring(color: string): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.03, 8, 18),
    new THREE.MeshBasicMaterial({ color: hex(color) }),
  );
}
