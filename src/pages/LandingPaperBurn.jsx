import { useLayoutEffect, useRef, useState } from "react";
import { createBurnRenderer, drawPaper, drawPaperFrame, paperRowOffset } from "./landing-paper-burn.js";
import "./landing-paper-burn.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
const holdMs = 1000;
const burnMs = 4400;
let introPlayed = false;

export default function LandingPaperBurn() {
  const [visible, setVisible] = useState(() => !introPlayed && !window.matchMedia(motionQuery).matches);
  const overlayRef = useRef(null);
  const paperRef = useRef(null);
  const canvasRef = useRef(null);

  useLayoutEffect(() => {
    if (!visible) return undefined;

    const overlay = overlayRef.current;
    const paper = paperRef.current;
    const poster = document.createElement("canvas");
    const canvas = canvasRef.current;
    const motion = window.matchMedia(motionQuery);
    let renderer;
    let cornerRadius = 0;
    let frame = 0;
    let deadline = 0;
    let finished = false;
    let startedAt;
    let grid;
    let rowOffset = 0;
    let paintedOffset;

    function finish() {
      if (finished) return;
      finished = true;
      introPlayed = true;
      cancelAnimationFrame(frame);
      // Drop the cover on the first interaction so input reaches the landing page.
      overlay.hidden = true;
      setVisible(false);
    }

    function draw(now) {
      startedAt ??= now;
      const elapsed = now - startedAt;
      const progress = Math.min(1, Math.max(0, (elapsed - holdMs) / burnMs));
      if (progress === 1) {
        finish();
        return;
      }

      rowOffset = paperRowOffset(elapsed);
      if (renderer) {
        renderer.draw(progress, elapsed / 1000, rowOffset);
      } else {
        paintPaper();
        if (progress > 0) {
          const radius = -24 + (cornerRadius + 58) * Math.pow(progress, 1.34);
          overlay.style.setProperty("--orbit-burn-cut", radius + "px");
        }
      }
      frame = requestAnimationFrame(draw);
    }

    function paintPaper() {
      if (paintedOffset === rowOffset || !grid) return;
      drawPaperFrame(paper, poster, grid, rowOffset);
      paintedOffset = rowOffset;
    }

    function resize() {
      const { width, height } = overlay.getBoundingClientRect();
      if (!width || !height || finished) return;
      cornerRadius = Math.hypot(width / 2, height / 2);
      grid = drawPaper(poster, width, height);
      if (renderer) {
        renderer.resize(width, height, grid);
      } else {
        paintedOffset = undefined;
        paintPaper();
      }
    }

    function stopIfHidden() {
      if (document.hidden) finish();
    }

    function stopIfReduced() {
      if (motion.matches) finish();
    }

    function start() {
      renderer = createBurnRenderer(canvas, poster);
      if (renderer) {
        resize();
        renderer.draw(0, 0, 0);
        overlay.dataset.renderer = "webgl";
      }
      frame = requestAnimationFrame(draw);
      deadline = window.setTimeout(finish, holdMs + burnMs + 350);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(overlay);
    resize();
    // Let the printed sheet paint before shader compilation starts.
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(start); });
    const skipEvents = ["pointerdown", "wheel", "keydown"];
    for (const event of skipEvents) {
      window.addEventListener(event, finish, { capture: true, passive: true });
    }
    canvas.addEventListener("webglcontextlost", finish);
    document.addEventListener("visibilitychange", stopIfHidden);
    motion.addEventListener("change", stopIfReduced);
    stopIfReduced();
    stopIfHidden();

    return () => {
      window.clearTimeout(deadline);
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer?.dispose();
      for (const event of skipEvents) window.removeEventListener(event, finish, true);
      canvas.removeEventListener("webglcontextlost", finish);
      document.removeEventListener("visibilitychange", stopIfHidden);
      motion.removeEventListener("change", stopIfReduced);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div ref={overlayRef} className="orbit-paper-burn" aria-hidden="true">
      <div className="orbit-paper-burn-surface">
        <canvas ref={paperRef} className="orbit-paper-burn-poster" />
      </div>
      <canvas ref={canvasRef} className="orbit-paper-burn-webgl" />
    </div>
  );
}
