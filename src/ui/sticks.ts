export interface Stick {
  x: number;
  y: number;
}

// Camera sits on +Z and looks toward -Z, so stick +x is world +x and stick up is world +y.

export function bindStick(id: string, onFlick: (x: number, y: number) => void): Stick {
  const node = document.querySelector(id);
  if (!(node instanceof HTMLElement)) {
    throw new Error(id);
  }
  const knob = node.querySelector(".knob");
  if (!(knob instanceof HTMLElement)) {
    throw new Error(`${id} knob`);
  }
  const stick: Stick = { x: 0, y: 0 };
  const move = (event: PointerEvent): void => {
    const rect = node.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const radius = Math.max(1, rect.width * 0.38);
    const len = Math.hypot(dx, dy);
    const span = len < 1e-4 ? 1 : len;
    const clamped = Math.min(len, radius);
    stick.x = (dx / span) * (clamped / radius);
    stick.y = (-dy / span) * (clamped / radius);
    knob.style.transform = `translate(${stick.x * radius}px, ${-stick.y * radius}px)`;
  };
  node.addEventListener("pointerdown", (event) => {
    node.setPointerCapture(event.pointerId);
    move(event);
  });
  node.addEventListener("pointermove", (event) => {
    if (!node.hasPointerCapture(event.pointerId)) {
      return;
    }
    move(event);
  });
  const end = (event: PointerEvent): void => {
    if (node.hasPointerCapture(event.pointerId)) {
      node.releasePointerCapture(event.pointerId);
    }
    const mag = Math.hypot(stick.x, stick.y);
    const fx = stick.x;
    const fy = stick.y;
    stick.x = 0;
    stick.y = 0;
    knob.style.transform = "translate(0px, 0px)";
    if (mag > 0.4) {
      onFlick(fx, fy);
    }
  };
  node.addEventListener("pointerup", end);
  node.addEventListener("pointercancel", end);
  node.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  return stick;
}
