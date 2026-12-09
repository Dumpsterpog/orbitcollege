import { useEffect } from "react";

export function useCarouselWheel(ref, move) {
  useEffect(() => {
    const viewport = ref.current;
    let distance = 0;
    let previous = 0;
    let lastMove = -Infinity;

    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - previous > 120 || Math.sign(distance) !== Math.sign(event.deltaX)) distance = 0;
      previous = now;
      if (now - lastMove < 280) return;
      distance += event.deltaX * (event.deltaMode === 0 ? 1 : 16);
      if (Math.abs(distance) < 45) return;
      move(Math.sign(distance));
      lastMove = now;
      distance = 0;
    }

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [ref, move]);
}
