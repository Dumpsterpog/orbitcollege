import { useEffect } from "react";

// Keeps --app-height equal to the visible height, so the on-screen keyboard
// shrinks the app instead of covering it.
//
// visualViewport "resize" covers the keyboard, but browser zoom (Ctrl +/-)
// changes the viewport without reliably firing it. A stale value then leaves
// the app shell too short or too tall, and the page background shows below
// it. The window's own resize event does fire on browser zoom, so both are
// listened to, and the value is re-read each time.
//
// Pinch zoom also fires visualViewport "resize", with a smaller height: at 2x
// the visible area is half as tall. Following it shrank the whole app to that
// height while zoomed, so the rest of the screen showed the page behind it,
// which is dark in the dark theme: the "black screen when you zoom" testers
// reported (10 Dec 2026). While zoomed in, the last height read at normal
// scale is kept.
export function useViewportHeight() {
  useEffect(() => {
    const vv = window.visualViewport;
    let last = 0;

    const setHeight = () => {
      const zoomed = vv && vv.scale > 1.01;
      let height;
      if (zoomed) {
        // Pinch-zoomed: keep what the app was. Before any reading at normal
        // scale, the layout viewport is the best guess.
        height = last || document.documentElement.clientHeight || window.innerHeight;
      } else {
        // At normal scale vv.height is the truth; it only differs from the
        // window's height while a keyboard is up.
        height = vv ? vv.height : window.innerHeight;
        last = height;
      }
      document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
    };

    setHeight();
    window.addEventListener("resize", setHeight);
    window.addEventListener("orientationchange", setHeight);
    vv?.addEventListener("resize", setHeight);
    return () => {
      window.removeEventListener("resize", setHeight);
      window.removeEventListener("orientationchange", setHeight);
      vv?.removeEventListener("resize", setHeight);
    };
  }, []);
}
