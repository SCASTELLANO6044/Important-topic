type Vec = [number, number, number];
type Color = [number, number, number];
const TAU = Math.PI * 2;

function makeBouquet() {
  let seed = 1206;
  const random = () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
  const points: number[] = [];
  const add = (p: Vec, c: Color, size = 1) => points.push(...p, ...c, size, random() * TAU);
  const mix = (a: Color, b: Color, t: number): Color => a.map((v, i) => v + (b[i] - v) * t) as Color;
  const green: Color = [.40, .59, .13];
  const pink: Color = [.91, .055, .38];
  const cream: Color = [.94, .72, .79];

  const flower = (center: Vec, scale: number, turn: number, tilt: number) => {
    const transform = (x: number, y: number, z: number): Vec => {
      const xx = x * Math.cos(turn) - y * Math.sin(turn);
      const yy = x * Math.sin(turn) + y * Math.cos(turn);
      return [center[0] + scale * (xx * Math.cos(tilt) + z * Math.sin(tilt)), center[1] + scale * yy, center[2] + scale * (z * Math.cos(tilt) - xx * Math.sin(tilt))];
    };
    const petal = (t: number, w: number, angle: number, layer: number): Vec => {
      const width = Math.pow(Math.sin(Math.PI * t), .8) * (layer ? .29 : .34);
      const radius = .035 + t * (layer ? 1.02 : 1.14);
      const ripple = Math.sin(t * 25 + angle) * .018 * Math.pow(Math.abs(w), 3);
      const z = .10 + .48 * Math.sin(t * Math.PI) - .42 * Math.pow(t, 4) + .22 * w * w + ripple;
      return transform(Math.cos(angle) * radius - Math.sin(angle) * width * w, Math.sin(angle) * radius + Math.cos(angle) * width * w, z + layer * .05);
    };
    for (let p = 0; p < 6; p++) {
      const angle = p / 6 * TAU + Math.PI / 2;
      for (let i = 0; i < 2100; i++) {
        const t = .015 + random() * .98;
        const w = random() * 2 - 1;
        const throat = Math.min(1, Math.max(0, (t - .12) / .32));
        let c = mix(green, pink, throat);
        const border = Math.max(0, (Math.abs(w) - .80) / .20);
        c = mix(c, cream, border * .88);
        const vein = .78 + .22 * Math.pow(Math.cos(w * 23 + Math.sin(t * 8)), 2);
        const spot = Math.sin(Math.floor(t * 43 + p * 3) * 127.1 + Math.floor(w * 21) * 311.7) * 43758.5453;
        const speckle = spot - Math.floor(spot) > .84 && t > .25 && t < .85 && Math.abs(w) < .84;
        const light = (speckle ? .20 : vein) * (.8 + random() * .30);
        c = c.map(v => v * light) as Color;
        add(petal(t, w, angle, p % 2), c, .8 + random() * .6);
      }
      // Fine pale threads along the ruffled petal edges, as in the reel.
      for (let i = 0; i < 240; i++) {
        const t = .08 + random() * .90;
        const side = i % 2 ? 1 : -1;
        const pos = petal(t, side, angle, p % 2);
        const length = random() * .035;
        for (let j = 0; j < 3; j++) add([pos[0] + Math.cos(angle) * length * j, pos[1] + Math.sin(angle) * length * j, pos[2]], [.68, .64, .75], .55);
      }
    }
    // Six fine stamens and their warm, pollen-covered anthers.
    for (let s = 0; s < 6; s++) {
      const a = s / 6 * TAU;
      for (let i = 0; i < 120; i++) {
        const t = i / 119;
        add(transform(Math.cos(a) * t * .34, Math.sin(a) * t * .34, .18 + t * .66), [.70, .78, .28], 1.25);
      }
      for (let i = 0; i < 140; i++) {
        const a2 = random() * TAU;
        add(transform(Math.cos(a) * .34 + Math.cos(a2) * random() * .035, Math.sin(a) * .34 + (random() - .5) * .13, .84 + Math.sin(a2) * .025), [.78 + random() * .16, .40 + random() * .15, .12], 1.5);
      }
    }
    return transform;
  };

  const heads: Vec[] = [[-.60, .75, .04], [.59, .22, -.05], [-.46, -.58, .34]];
  // Stems and long, tapered leaves form one connected bouquet.
  for (let s = 0; s < heads.length + 1; s++) {
    const head: Vec = s === 3 ? [.44, 1.35, -.15] : heads[s];
    for (let i = 0; i < 1500; i++) {
      const t = random();
      const a = random() * TAU;
      add([head[0] * t + Math.sin(t * Math.PI) * .10 + Math.cos(a) * .016, -1.85 + (head[1] + 1.85) * t, -.12 + (head[2] + .12) * t + Math.sin(a) * .016], [.10, .25 + random() * .16, .12], 1.2);
    }
    for (let l = 0; l < 2; l++) {
      const direction = (s + l) % 2 ? 1 : -1;
      const rootY = -1.36 + l * .55 + s * .13;
      for (let i = 0; i < 900; i++) {
        const t = random(), w = random() * 2 - 1;
        const width = Math.sin(t * Math.PI) * .11;
        add([head[0] * .38 + direction * t * .60, rootY + t * .58 + width * w, -.20 + Math.sin(t * Math.PI) * .20 + width * w], [.10 + Math.abs(w) * .06, .25 + (1 - Math.abs(w)) * .16, .10], .9);
      }
    }
  }
  // A closed lily bud above the open flowers.
  for (let i = 0; i < 2300; i++) {
    const t = random(), a = random() * TAU;
    const r = Math.pow(Math.sin(t * Math.PI), .9) * .105;
    add([.44 + Math.cos(a) * r + t * .1, 1.25 + t * .46, -.15 + Math.sin(a) * r], [.30 + random() * .12, .43 + random() * .20, .11], 1);
  }
  flower(heads[0], .78, -.23, -.28);
  flower(heads[1], .79, .35, .37);
  flower(heads[2], .70, -.45, -.25);
  return new Float32Array(points);
}

export function createBouquet(canvas: HTMLCanvasElement) {
  const points = makeBouquet();
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0, time = 0, previous = 0, destroyed = false;
  let draw: () => void;
  let release = () => {};

  if (gl) {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Flower shader failed");
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, `
      attribute vec3 position;
      attribute vec3 color;
      attribute float size;
      attribute float phase;
      uniform float time;
      uniform float density;
      varying vec3 vColor;
      void main() {
        float angle = sin(time * .16) * .30;
        vec3 p = position;
        p.x += sin(time * .55 + p.y * 1.3) * .012 * max(0., p.y + 1.85);
        p = vec3(p.x * cos(angle) + p.z * sin(angle), p.y, -p.x * sin(angle) + p.z * cos(angle));
        float perspective = 5.8 / (5.8 - p.z);
        gl_Position = vec4(p.x * perspective / 1.95, (p.y + .08) * perspective / 1.95, -p.z * .15, 1.);
        gl_PointSize = max(1., size * density * perspective);
        vColor = color * (.92 + .08 * sin(time * 1.2 + phase));
      }
    `);
    const fragment = compile(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        if (d > 1.) discard;
        gl_FragColor = vec4(vColor, (1. - smoothstep(.3, 1., d)) * .9);
      }
    `);
    const program = gl.createProgram()!;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Flower renderer failed");
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    for (const [name, length, offset] of [["position", 3, 0], ["color", 3, 3], ["size", 1, 6], ["phase", 1, 7]] as const) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, length, gl.FLOAT, false, 32, offset * 4);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const timeLocation = gl.getUniformLocation(program, "time");
    const densityLocation = gl.getUniformLocation(program, "density");
    draw = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLocation, time);
      gl.uniform1f(densityLocation, canvas.width / 550 * 3.2);
      gl.drawArrays(gl.POINTS, 0, points.length / 8);
    };
    release = () => { gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); };
  } else {
    // The same bouquet stays visible when WebGL is unavailable.
    const ctx = canvas.getContext("2d");
    draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const angle = Math.sin(time * .16) * .30;
      for (let i = 0; i < points.length; i += 8) {
        const x = points[i] * Math.cos(angle) + points[i + 2] * Math.sin(angle);
        const z = -points[i] * Math.sin(angle) + points[i + 2] * Math.cos(angle);
        const perspective = 5.8 / (5.8 - z);
        const size = Math.max(.7, points[i + 6] * canvas.width / 550 * 1.6);
        ctx.fillStyle = `rgba(${Math.round(points[i + 3] * 255)},${Math.round(points[i + 4] * 255)},${Math.round(points[i + 5] * 255)},.8)`;
        ctx.fillRect((.5 + x * perspective / 3.90) * canvas.width, (.5 - (points[i + 1] + .08) * perspective / 3.90) * canvas.height, size, size);
      }
    };
  }

  const resize = () => {
    const size = Math.max(1, Math.round(canvas.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2)));
    canvas.width = size; canvas.height = size;
    draw();
  };
  const animate = (now: number) => {
    if (destroyed) return;
    if (previous) time += Math.min((now - previous) / 1000, .05);
    previous = now;
    draw();
    frame = requestAnimationFrame(animate);
  };
  const sync = () => {
    cancelAnimationFrame(frame); previous = 0;
    if (!paused && !document.hidden && !destroyed) frame = requestAnimationFrame(animate);
    else draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  resize(); sync();
  return {
    setPaused(value: boolean) { paused = value; sync(); },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      release();
    },
  };
}
