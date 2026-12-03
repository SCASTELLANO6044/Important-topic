// A seeded point cloud projected into a character grid. No images or WebGL needed.
export type SceneControls = { playing: boolean; snow: boolean; speed: number };
export type SceneStats = { rotation: number; characters: number; time: number };
type Point = {
  x: number; y: number; z: number; color: number; glyph: string;
  reveal: number; shimmer: number; star?: boolean;
};

const TAU = Math.PI * 2;
const GREENS = ["#295b40", "#398758", "#54a66b", "#7ec48a"];
const PALETTE = [...GREENS, "#e4be63", "#fff0a5", "#bb424a", "#ec6467", "#687ed2", "#b0a1e5", "#775244", "#697888", "#b9c9d4", "#edf5ff"];
const NEEDLES = "vxVWX%&*#";
export const ORBIT_MESSAGES = [
  "I love you Dominika",
  "I want to spend this and the rest of my Christmas together",
] as const;

function randomSource(seed: number) {
  return () => {
    seed |= 0;
    seed = seed + 0x6d2b79f5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function envelope(y: number) {
  return Math.max(0.018, 1.36 * Math.pow(Math.max(0, 1 - y / 3.42), 0.85));
}

function makeTree() {
  const random = randomSource(1225);
  const points: Point[] = [];
  const add = (x: number, y: number, z: number, color: number, glyph: string, reveal: number, shimmer = 0, star = false) => {
    points.push({ x, y, z, color, glyph, reveal, shimmer, star });
  };
  const needle = (x: number, y: number, z: number) => {
    add(x, y, z, Math.floor(random() * 3), NEEDLES[Math.floor(random() * NEEDLES.length)], 0.5 + y * 1.35 + random() * 0.25);
  };

  // Dense whorls of drooping branches keep the outline organic as it turns.
  for (let layer = 0; layer < 26; layer++) {
    const y = 0.28 + layer / 25 * 3.1;
    const radius = envelope(y);
    const branches = Math.floor(7 + 10 * (1 - y / 3.5));
    for (let branch = 0; branch < branches; branch++) {
      const angle = branch / branches * TAU + layer * 0.77;
      const length = radius * (0.85 + random() * 0.18);
      for (let step = 0; step < 20; step++) {
        const f = step / 19;
        const r = length * f;
        const droop = y - Math.pow(f, 1.7) * (0.09 + radius * 0.08);
        for (let leaf = 0; leaf < 3; leaf++) {
          const spread = (random() - 0.5) * (0.05 + radius * 0.14) * (1 - f * 0.6);
          needle(Math.cos(angle) * r - Math.sin(angle) * spread, droop + (random() - 0.4) * 0.09, Math.sin(angle) * r + Math.cos(angle) * spread);
        }
      }
    }
  }
  for (let i = 0; i < 2600; i++) {
    const y = 0.23 + random() * 3.13;
    const angle = random() * TAU;
    const radius = envelope(y) * (0.55 + random() * 0.4);
    needle(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  }
  for (let i = 0; i < 180; i++) {
    const angle = random() * TAU;
    add(Math.cos(angle) * 0.1, random() * 0.39 - 0.04, Math.sin(angle) * 0.1, 10, "#", 0.2);
  }

  // A continuous gold helix wraps all the way around the branches.
  for (let i = 0; i < 2400; i++) {
    const u = i / 2399;
    const y = 0.46 + u * 2.75;
    const angle = u * TAU * 4.5;
    const radius = envelope(y) + 0.035 + (random() - 0.5) * 0.045;
    add(Math.cos(angle) * radius, y + (random() - 0.5) * 0.055, Math.sin(angle) * radius, random() > 0.8 ? 5 : 4, "~=@#"[i % 4], 5 + u * 3.3, random() * TAU);
  }

  // Fibonacci-distributed baubles are small spheres, rather than flat dots.
  for (let ball = 0; ball < 36; ball++) {
    const u = (ball + 0.4) / 36;
    const y = 0.4 + u * 2.8;
    const angle = ball * 2.399963;
    const radius = envelope(y) + 0.045;
    const size = 0.052 + (1 - u) * 0.035;
    for (let i = 0; i < 58; i++) {
      const sy = 1 - 2 * (i + 0.5) / 58;
      const sr = Math.sqrt(1 - sy * sy);
      const sa = i * 2.399963;
      add(Math.cos(angle) * radius + Math.cos(sa) * sr * size, y + sy * size, Math.sin(angle) * radius + Math.sin(sa) * sr * size, ball % 4 === 0 ? 4 : 6, "oO@"[i % 3], 8.2 + u * 2.5);
    }
  }
  for (let i = 0; i < 170; i++) {
    const u = (i + 0.5) / 170;
    const y = 0.3 + u * 3.04;
    const angle = i * 2.399963;
    const radius = envelope(y) + 0.05;
    add(Math.cos(angle) * radius, y, Math.sin(angle) * radius, 5, "+", 10.1 + u * 1.2, i * 1.71);
  }

  // The star faces the viewer, keeping its five-point silhouette legible.
  const vertices = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? 0.255 : 0.115;
    return [Math.cos(angle) * radius, -Math.sin(angle) * radius];
  });
  for (let triangle = 0; triangle < 10; triangle++) {
    const a = vertices[triangle];
    const b = vertices[(triangle + 1) % 10];
    for (let i = 0; i < 65; i++) {
      let u = random(), v = random();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      add(a[0] * u + b[0] * v, 3.58 + a[1] * u + b[1] * v, (random() - 0.5) * 0.11, random() > 0.3 ? 5 : 4, "*@#"[i % 3], 11.6 + random() * 0.4, i, true);
    }
  }

  function gift(cx: number, cz: number, width: number, height: number, color: number, reveal: number) {
    for (let face = 0; face < 5; face++) {
      for (let u = -width / 2; u <= width / 2; u += 0.027) {
        const vertical = face === 4 ? width : height;
        for (let v = 0; v <= vertical; v += 0.027) {
          let x = u, y = v, z = width / 2;
          if (face === 1) z = -width / 2;
          if (face === 2 || face === 3) { x = face === 2 ? width / 2 : -width / 2; z = u; }
          if (face === 4) { y = height; z = v - width / 2; }
          const ribbon = Math.abs(u) < 0.045 || (face === 4 && Math.abs(z) < 0.045);
          add(cx + x, y - 0.08, cz + z, ribbon ? 4 : color, ribbon ? "+=#"[Math.floor(random() * 3)] : "%x#"[Math.floor(random() * 3)], reveal + random() * 0.35);
        }
      }
    }
    for (let i = 0; i < 100; i++) {
      const angle = i / 100 * TAU;
      add(cx + Math.sin(angle) * 0.16, height - 0.04 + Math.abs(Math.cos(angle)) * 0.08, cz + Math.sin(angle * 2) * 0.065, 4, "~", reveal + 0.4);
    }
  }
  gift(-1.1, 0.35, 0.43, 0.48, 8, 12.2);
  gift(0.94, 0.6, 0.43, 0.35, 6, 12.6);
  gift(-0.3, 1.12, 0.53, 0.34, 6, 13);
  return points;
}

export function createScene(canvas: HTMLCanvasElement, readControls: () => SceneControls, onStats: (stats: SceneStats) => void, reducedMotion: boolean) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const points = makeTree();
  const random = randomSource(2026);
  const flakes = Array.from({ length: 650 }, () => ({ x: random(), y: random(), speed: 0.012 + random() * 0.029, phase: random() * TAU, bright: random(), glyph: random() > 0.75 ? "+" : random() > 0.5 ? "*" : "." }));
  let width = 0, height = 0, cols = 0, rows = 0, cellW = 0, cellH = 0;
  let glyphs: string[] = [], colors = new Uint8Array(0), depths = new Float32Array(0);
  let sceneTime = reducedMotion ? 20 : 0;
  let animationId = 0, lastFrame = 0, lastStats = -1;
  let dirty = true, destroyed = false;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fontSize = Math.max(7, Math.min(12, width / 86, height / 78));
    ctx.font = `${fontSize}px ui-monospace, "Cascadia Code", Consolas, monospace`;
    ctx.textBaseline = "middle";
    cellW = ctx.measureText("M").width;
    cellH = fontSize * 1.17;
    cols = Math.ceil(width / cellW); rows = Math.ceil(height / cellH);
    glyphs = new Array(cols * rows).fill("");
    colors = new Uint8Array(cols * rows); depths = new Float32Array(cols * rows);
    dirty = true;
  }

  function put(x: number, y: number, depth: number, glyph: string, color: number) {
    const col = Math.floor(x / cellW), row = Math.floor(y / cellH);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    const index = row * cols + col;
    if (depth < depths[index]) return;
    depths[index] = depth; glyphs[index] = glyph; colors[index] = color;
  }

  function draw() {
    const controls = readControls();
    glyphs.fill(""); depths.fill(-Infinity);
    ctx.fillStyle = "#070c10"; ctx.fillRect(0, 0, width, height);
    const top = width < 600 ? 90 : 70;
    const bottom = height - (width < 600 ? 172 : 125);
    const scale = Math.max(24, Math.min((bottom - top) / 4.25, (width - 30) / 3.65));
    const baseline = (top + bottom) / 2 + scale * 1.65;
    const horizon = baseline - scale * 1.35;
    const angle = sceneTime * Math.PI / 10 + 0.2;
    const c = Math.cos(angle), s = Math.sin(angle);

    // A dotted ground plane fades toward the horizon, as in the terminal scene.
    for (let row = Math.floor(horizon / cellH); row < rows - 5; row += 2) {
      const progress = (row * cellH - horizon) / Math.max(1, height - horizon);
      for (let col = row % 3; col < cols; col += 3) {
        if ((col * 7 + row * 11) % 17 === 0) continue;
        put(col * cellW, row * cellH, -100, progress > 0.4 ? "·" : ".", 11);
      }
    }

    if (controls.snow) {
      const count = Math.min(flakes.length, Math.floor(width * height / 1300));
      for (let i = 0; i < count; i++) {
        const flake = flakes[i];
        const x = ((flake.x + Math.sin(sceneTime * 0.19 + flake.phase) * 0.024 + sceneTime * 0.003) % 1) * width;
        const y = ((flake.y + sceneTime * flake.speed) % 1) * height;
        put(x, y, flake.bright > 0.94 ? 8 : -50, flake.glyph, flake.bright > 0.8 ? 13 : flake.bright > 0.3 ? 12 : 11);
      }
    }

    for (const point of points) {
      if (point.reveal > sceneTime) continue;
      const pc = point.star ? 1 : c;
      const ps = point.star ? 0 : s;
      const x = point.x * pc + point.z * ps;
      const z = point.z * pc - point.x * ps;
      const perspective = 7 / (7 - z);
      const screenX = width / 2 + x * scale * perspective;
      const screenY = baseline - (point.y + z * 0.14) * scale * perspective;
      let color = point.color;
      if (color <= 2) {
        const shade = Math.sin(point.x * 2 + point.z * 3 + angle) * 0.4 + z * 0.22;
        color = Math.max(0, Math.min(3, color + (shade > 0.35 ? 1 : shade < -0.5 ? -1 : 0)));
      } else if (color === 6 && z > 0.5) color = 7;
      if (point.shimmer && color === 5 && Math.sin(sceneTime * 2 + point.shimmer) < -0.4) color = 4;
      put(screenX, screenY, z, point.glyph, color);
    }

    const message = "M E R R Y   C H R I S T M A S";
    const letters = Math.min(message.length, Math.floor(Math.max(0, sceneTime - 14) * 10));
    const messageX = width / 2 - message.length * cellW / 2;
    for (let i = 0; i < letters; i++) {
      if (message[i] !== " ") put(messageX + i * cellW, baseline + scale * 0.5, 10, message[i], [4, 6, 2][Math.floor(i / 2) % 3]);
    }

    let characters = 0;
    // Batch by palette to avoid thousands of canvas state changes per frame.
    for (let color = 0; color < PALETTE.length; color++) {
      ctx.fillStyle = PALETTE[color];
      ctx.shadowColor = PALETTE[color];
      ctx.shadowBlur = color === 5 ? 7 : color === 7 || color === 13 ? 3 : 0;
      ctx.globalAlpha = color === 11 ? 0.38 : 1;
      for (let i = 0; i < glyphs.length; i++) {
        if (!glyphs[i] || colors[i] !== color) continue;
        ctx.fillText(glyphs[i], (i % cols) * cellW, Math.floor(i / cols) * cellH);
        characters++;
      }
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;

    // Billboard each letter on a horizontal 3D ring. The back arc passes behind
    // the tree, and letters narrow naturally as the ring turns away from us.
    if (sceneTime >= 5) {
      ctx.save();
      ctx.font = `${Math.max(13, Math.min(20, scale * 0.12))}px ui-monospace, "Cascadia Code", Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      const rings = [
        { text: ORBIT_MESSAGES[0], radius: 1.04, y: 2.48, color: "#fff0ba" },
        { text: ORBIT_MESSAGES[1], radius: 1.68, y: 1.13, color: "#f4b4c5" },
      ];
      const fade = Math.min(1, (sceneTime - 5) / 0.8);
      for (const ring of rings) {
        const span = Math.min(TAU * 0.9, (ring.text.length - 1) * (ctx.measureText("M").width + 2) / (ring.radius * scale));
        for (let i = 0; i < ring.text.length; i++) {
          if (ring.text[i] === " ") continue;
          const theta = (i / (ring.text.length - 1) - 0.5) * span - sceneTime * Math.PI / 10;
          const facing = Math.cos(theta);
          const x = Math.sin(theta) * ring.radius;
          const z = facing * ring.radius;
          const perspective = 7 / (7 - z);
          const screenX = width / 2 + x * scale * perspective;
          const screenY = baseline - (ring.y + z * 0.14) * scale * perspective;
          const col = Math.floor(screenX / cellW), row = Math.floor(screenY / cellH);
          if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
          const depth = depths[row * cols + col];
          if (depth > z && depth < 8) continue;
          if (Math.abs(facing) < 0.12) continue;
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.scale(facing * perspective, perspective);
          ctx.globalAlpha = fade * (facing > 0 ? 1 : 0.35);
          ctx.strokeStyle = "#070c10";
          ctx.lineWidth = 3;
          ctx.strokeText(ring.text[i], 0, 0);
          ctx.fillStyle = ring.color;
          ctx.shadowColor = ring.color;
          ctx.shadowBlur = facing > 0 ? 5 : 0;
          ctx.fillText(ring.text[i], 0, 0);
          ctx.restore();
          characters++;
        }
      }
      ctx.restore();
    }

    if (Math.floor(sceneTime * 4) !== lastStats || dirty) {
      onStats({ rotation: (sceneTime * 18) % 360, characters, time: sceneTime });
      lastStats = Math.floor(sceneTime * 4);
    }
  }

  function frame(now: number) {
    if (destroyed) return;
    const controls = readControls();
    if (!document.hidden && (now - lastFrame >= 1000 / 30 || dirty)) {
      const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0;
      if (controls.playing) sceneTime += elapsed * controls.speed;
      if (controls.playing || dirty) draw();
      dirty = false; lastFrame = now;
    }
    animationId = requestAnimationFrame(frame);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  animationId = requestAnimationFrame(frame);

  return {
    refresh() { dirty = true; },
    restart() { sceneTime = 0; lastStats = -1; dirty = true; },
    finish() { sceneTime = 20; dirty = true; },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(animationId);
      observer.disconnect();
    },
  };
}
