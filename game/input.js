// input.js — keyboard dan mouse untuk Kampung Kickoff.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
    pressed: new Set(),
  };

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(key);
    input.keys.add(key);
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  window.addEventListener("blur", () => {
    input.keys.clear();
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  canvas.addEventListener("mousemove", (event) => {
    const point = canvasPoint(event);
    input.mouse.x = point.x;
    input.mouse.y = point.y;
  });
  canvas.addEventListener("mousedown", (event) => {
    const point = canvasPoint(event);
    input.mouse.x = point.x;
    input.mouse.y = point.y;
    input.mouse.clicked = true;
    input.mouse.clickX = point.x;
    input.mouse.clickY = point.y;
  });

  return input;
}

// Arah gerak dari WASD / panah; dinormalisasi.
export function moveDirection(input) {
  let dx = 0;
  let dy = 0;
  if (input.keys.has("a") || input.keys.has("arrowleft")) dx -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) dx += 1;
  if (input.keys.has("w") || input.keys.has("arrowup")) dy -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) dy += 1;
  if (dx === 0 && dy === 0) return { x: 0, y: 0 };
  const len = Math.sqrt(dx * dx + dy * dy);
  return { x: dx / len, y: dy / len };
}

// Ambil sekali tombol yang baru ditekan sejak frame lalu.
export function takePressed(input, key) {
  if (!input.pressed.has(key)) return false;
  input.pressed.delete(key);
  return true;
}

export function takeClick(input) {
  if (!input.mouse.clicked) return null;
  input.mouse.clicked = false;
  return { x: input.mouse.clickX, y: input.mouse.clickY };
}

export function clearPressed(input) {
  input.pressed.clear();
}
