import * as THREE from "three";
import { config } from "../sim/config";
import { hex } from "./color";

export interface ActorParts {
  group: THREE.Group;
  left: THREE.Mesh[];
  right: THREE.Mesh[];
}

export function makeActor(scene: THREE.Scene): ActorParts {
  const group = new THREE.Group();
  const body = box(0.5, 0.5, 0.28, config.palette.body);
  body.position.set(0, 0.34, 0);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 10),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.head) }),
  );
  head.position.set(0, 0.7, 0);
  const pack = box(0.28, 0.3, 0.12, config.palette.pack);
  pack.position.set(0, 0.36, 0.18);
  const nose = box(0.08, 0.08, 0.1, config.palette.body);
  nose.position.set(0, 0.7, -0.2);
  group.add(body);
  group.add(head);
  group.add(pack);
  group.add(nose);
  scene.add(group);
  return {
    group,
    left: noodles(scene, config.palette.left),
    right: noodles(scene, config.palette.right),
  };
}

function noodles(scene: THREE.Scene, color: string): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i += 1) {
    const end = i === 5;
    const radius = end ? 0.11 : 0.07;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 10, 8),
      new THREE.MeshLambertMaterial({ color: hex(color) }),
    );
    scene.add(mesh);
    meshes.push(mesh);
  }
  return meshes;
}

function box(w: number, h: number, d: number, color: string): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: hex(color) }),
  );
}
