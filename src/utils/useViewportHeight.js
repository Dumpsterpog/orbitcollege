import { useEffect } from "react";

// Keeps --app-height equal to the visible height, so the on-screen keyboard
// shrinks the app instead of covering it.
//
// visualViewport "resize" covers the keyboard and pinch zoom, but browser zoom
// (Ctrl +/-) changes the viewport without reliably firing it. A stale value
// then leaves the app shell too short or too tall, and the page background
// shows below it. The window's own resize event does fire on browser zoom, so
// both are listened to, and the value is re-read each time.
export function useViewportHeight() {
  useEffect(() => {
    const vv = window.visualViewport;

    const setHeight = () => {
      // Without a visual viewport, or at normal scale, the window's own height
      // is the truth; vv.height only differs while pinch-zoomed or with a keyboard up.
      const height = vv ? vv.height : window.innerHeight;
      document.documentElement.style.setProperty("--app-height", `${height}px`);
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
