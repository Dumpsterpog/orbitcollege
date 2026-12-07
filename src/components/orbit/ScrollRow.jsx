import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";

// The sideways row: a heading with arrows, and cards that scroll and snap
// sideways under it. The row runs to the edge of the page so a half-shown card
// says there is more; the arrows page by most of a screen.
export function ScrollRow({ id, title, eyebrow, count, action, children, className, gutter = "px-5 sm:px-8 lg:px-10" }) {
  const scroller = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure]);

  const page = (dir) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const scrolls = !(edge.start && edge.end);

  return (
    <section className={cx("relative", className)} aria-labelledby={id}>
      <div className={cx("flex items-end justify-between gap-4", gutter)}>
        <div className="min-w-0">
          {eyebrow && <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>}
          <h2 id={id} className="flex items-baseline gap-2.5 font-display text-[26px] font-bold leading-none tracking-[-0.025em] text-ink sm:text-[30px]">
            {title}
            {count != null && <span className="text-[15px] font-semibold tracking-normal text-ink-3 tabular">{count}</span>}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {scrolls && (
            <span className="hidden items-center gap-1.5 sm:flex">
              <button type="button" onClick={() => page(-1)} disabled={edge.start} aria-label={`Back through ${title}`}
                className="grid h-10 w-10 place-items-center rounded-full bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] transition-[opacity,transform] hover:bg-bg-sunken active:scale-95 disabled:opacity-35">
                <ArrowLeft size={18} weight="bold" />
              </button>
              <button type="button" onClick={() => page(1)} disabled={edge.end} aria-label={`More ${title}`}
                className="grid h-10 w-10 place-items-center rounded-full bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] transition-[opacity,transform] hover:bg-bg-sunken active:scale-95 disabled:opacity-35">
                <ArrowRight size={18} weight="bold" />
              </button>
            </span>
          )}
        </div>
      </div>
      <div
        ref={scroller}
        onScroll={measure}
        className={cx("no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth sm:gap-5", gutter)}
        style={{ scrollPaddingInline: "2.5rem" }}
      >
        {children}
        <span className="w-px shrink-0" aria-hidden="true" />
      </div>
    </section>
  );
}

export function SeeAll({ onClick, children = "See all" }) {
  return (
    <button type="button" onClick={onClick}
      className="h-10 rounded-full px-4 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-bg-sunken hover:text-ink">
      {children}
    </button>
  );
}
