import { useEffect, useRef } from "react";
import "./explore.css";

// The home page opener: a field of faint dots that run Conway's Game of Life,
// with "Welcome to Orbit." in a gradient over it. The dot field is the footer
// animation on lu.ma, read from its own code: an 8px grid, a step every 160ms,
// new patterns seeded every 60 steps, cells that die fading out over 6 steps,
// and a colour per column along purple, pink, orange and gold.

const CELL = 8;
const STEP_MS = 160;
const FADE_STEPS = 6;
const STOPS = ["#ab46dd", "#f31a7c", "#f8712b", "#eaab26"].map((hex) => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16),
]);

const PATTERNS = [
  [[0,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,1],[0,4],[1,0],[2,0],[2,4],[3,0],[3,1],[3,2],[3,3]],
  [[0,1],[0,2],[1,0],[1,1],[2,1]],
  [[0,1],[1,3],[2,0],[2,1],[2,4],[2,5],[2,6]],
  [[0,6],[1,0],[1,1],[2,1],[2,5],[2,6],[2,7]],
  [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,2]],
  [[0,0],[0,1],[0,2],[2,1],[3,1]],
  [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9]],
  [[0,0],[1,0],[1,2],[2,0],[2,1],[3,0]],
  [[0,0],[0,2],[0,3],[1,0],[1,1],[1,2],[2,1]],
  [[0,2],[0,3],[1,1],[1,4],[2,0],[2,5],[3,0],[3,5],[4,1],[4,4],[5,2],[5,3]],
  [[0,1],[0,2],[1,0],[1,3],[2,1],[2,3],[3,2]],
  [[0,0],[0,1],[1,0],[2,3],[3,2],[3,3]],
  [[0,1],[1,2],[1,3],[2,0],[2,1],[3,2]],
];

function layer(size) {
  return { alive: new Uint8Array(size), age: new Uint8Array(size), dying: new Uint8Array(size) };
}

function stamp(grid, count) {
  const { rows, cols, cells } = grid;
  for (let n = 0; n < count; n++) {
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const r0 = Math.floor(Math.random() * rows);
    const c0 = Math.floor(Math.random() * cols);
    for (const [dr, dc] of pattern) {
      const i = ((r0 + dr) % rows) * cols + ((c0 + dc) % cols);
      cells.alive[i] = 1; cells.age[i] = 0; cells.dying[i] = 0;
    }
  }
}

function createGrid(rows, cols) {
  const grid = { rows, cols, cells: layer(rows * cols), next: layer(rows * cols) };
  stamp(grid, Math.max(12, Math.floor((rows * cols) / 400)));
  const { alive } = grid.cells;
  for (let i = 0; i < alive.length; i++) if (!alive[i] && Math.random() < 0.03) alive[i] = 1;
  return grid;
}

const seed = (grid) => stamp(grid, Math.max(2, Math.floor((grid.rows * grid.cols) / 3000)));

function step(grid) {
  const { rows, cols, cells, next } = grid;
  const { alive, age, dying } = cells;
  for (let r = 0; r < rows; r++) {
    const up = ((r - 1 + rows) % rows) * cols;
    const mid = r * cols;
    const down = ((r + 1) % rows) * cols;
    for (let c = 0; c < cols; c++) {
      const l = (c - 1 + cols) % cols;
      const rt = (c + 1) % cols;
      const n = alive[up + l] + alive[up + c] + alive[up + rt] + alive[mid + l] + alive[mid + rt] + alive[down + l] + alive[down + c] + alive[down + rt];
      const i = mid + c;
      const was = alive[i];
      if ((was && n === 2) || n === 3) {
        next.alive[i] = 1;
        next.age[i] = was ? Math.min(age[i] + 1, 3) : 0;
        next.dying[i] = 0;
      } else {
        next.alive[i] = 0;
        next.age[i] = 0;
        next.dying[i] = was ? FADE_STEPS : Math.max(0, dying[i] - 1);
      }
    }
  }
  grid.cells = next;
  grid.next = cells;
}

// A lighter tint of the gradient colour at each column, as on lu.ma.
function columnColors(cols) {
  return Array.from({ length: cols }, (_, c) => {
    const t = (cols > 1 ? c / (cols - 1) : 0) * (STOPS.length - 1);
    const i = Math.min(Math.floor(t), STOPS.length - 2);
    const f = t - i;
    const mix = (k) => {
      const v = STOPS[i][k] + (STOPS[i + 1][k] - STOPS[i][k]) * f;
      return Math.round(v + (255 - v) * 0.4);
    };
    return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
  });
}

function DotField() {
  const wrap = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const host = wrap.current;
    const el = canvas.current;
    if (!host || !el) return undefined;
    const ctx = el.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let grid = null;
    let colors = [];
    let raf = 0;
    let visible = false;
    let last = 0;
    let ticks = 0;

    const draw = () => {
      if (!grid) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, el.width / dpr, el.height / dpr);
      const ox = ((el.width / dpr) % CELL) / 2;
      const oy = ((el.height / dpr) % CELL) / 2;
      const { rows, cols, cells } = grid;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let color = "#fff", alpha = 0.08, radius = 1.1;
          if (cells.alive[i]) {
            const fresh = cells.age[i] < 3;
            color = colors[c] || "#fff";
            alpha = fresh ? 0.36 : 0.24;
            radius = 1.1 + (fresh ? 0.6 : 0.2);
          } else if (cells.dying[i] > 0) {
            const f = cells.dying[i] / FADE_STEPS;
            color = colors[c] || "#fff";
            alpha = 0.1 * f;
            radius = 1.1 * (0.8 + 0.2 * f);
          }
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(ox + CELL * c + 4, oy + CELL * r + 4, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const frame = (now) => {
      if (!visible) return;
      if (now - last >= STEP_MS) {
        last = now;
        ticks += 1;
        step(grid);
        if (ticks % 60 === 0) seed(grid);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = host.clientWidth;
      const h = host.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      const cols = Math.ceil(w / CELL) + 1;
      const rows = Math.ceil(h / CELL) + 1;
      grid = createGrid(rows, cols);
      colors = columnColors(cols);
      ticks = 0;
      draw();
    };

    size();
    const resize = new ResizeObserver(size);
    resize.observe(host);

    // Only animate while on screen, and not at all if motion is reduced.
    const watch = new IntersectionObserver(([entry]) => {
      if (reduced) return;
      if (entry.isIntersecting && !visible) { visible = true; raf = requestAnimationFrame(frame); }
      else if (!entry.isIntersecting) { visible = false; cancelAnimationFrame(raf); }
    });
    watch.observe(host);

    return () => { resize.disconnect(); watch.disconnect(); visible = false; cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="xp-dots" ref={wrap} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}

export function HomeHero({ name = "Orbit", title, subtitle, children }) {
  return (
    <section className="xp-hero xp-home-hero" aria-label={title || `Welcome to ${name}`}>
      <DotField />
      <div className="xp-home-inner">
        <h1 className="xp-welcome">{title || `Welcome to ${name}.`}</h1>
        {subtitle && <p className="xp-home-sub">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
