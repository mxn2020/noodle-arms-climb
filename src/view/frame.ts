import * as THREE from "three";

// Yaw 0 faces (0, 0, -1). mesh.rotation.y is -yaw. Only heading sin/cos in the project.
export function forwardFromYaw(yaw: number, out: THREE.Vector3): THREE.Vector3 {
  const rotY = -yaw;
  out.set(-Math.sin(rotY), 0, -Math.cos(rotY));
  return out;
}

export function applyYaw(mesh: THREE.Object3D, yaw: number): void {
  mesh.rotation.y = -yaw;
}

export function assertFrame(): void {
  const fwd = new THREE.Vector3();
  forwardFromYaw(0, fwd);
  if (fwd.distanceTo(new THREE.Vector3(0, 0, -1)) > 1e-6) {
    throw new Error("yaw 0");
  }
  const probe = new THREE.Object3D();
  applyYaw(probe, 0.4);
  probe.updateMatrixWorld(true);
  forwardFromYaw(0.4, fwd);
  const local = new THREE.Vector3(0, 0, -1).applyQuaternion(probe.quaternion);
  if (local.distanceTo(fwd) > 1e-5) {
    throw new Error("yaw mesh");
  }
  if (Math.abs(probe.rotation.y + 0.4) > 1e-6) {
    throw new Error("rotation.y");
  }
}
