import { useEffect } from "react";
import { X } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";

// A dialog in the new look: a card in the middle on a computer, a sheet from
// the bottom on a phone. Escape and a click outside close it.
export function Sheet({ title, sub, onClose, children, footer, width = "sm:max-w-[460px]" }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 backdrop-blur-[2px] animate-fade-in sm:items-center sm:p-6"
      onClick={onClose} role="presentation">
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={cx("flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-bg-raised shadow-pop animate-rise sm:rounded-[28px]", width)}>
        <div className="flex items-start gap-3 px-6 pb-2 pt-6">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[24px] font-bold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
            {sub && <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{sub}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-bg-sunken hover:text-ink">
            <X size={18} weight="bold" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-3">{children}</div>
        {footer && <div className="border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Pill({ children, tone = "default", className }) {
  return (
    <span className={cx(
      "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-semibold",
      tone === "accent" ? "bg-accent-wash text-accent" : tone === "ink" ? "bg-solid text-solid-ink" : "bg-bg-sunken text-ink-2",
      className
    )}>{children}</span>
  );
}

export function Panel({ title, action, children, className }) {
  return (
    <section className={cx("rounded-[22px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))]", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center gap-2">
          {title && <h3 className="min-w-0 flex-1 font-display text-[18px] font-bold tracking-[-0.01em] text-ink">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SolidButton({ children, className, ...rest }) {
  return (
    <button type="button" {...rest}
      className={cx("inline-flex h-11 items-center justify-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink transition-colors hover:bg-solid-press disabled:cursor-not-allowed disabled:opacity-40", className)}>
      {children}
    </button>
  );
}

export function SoftButton({ children, className, ...rest }) {
  return (
    <button type="button" {...rest}
      className={cx("inline-flex h-11 items-center justify-center gap-2 rounded-full bg-bg-sunken px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-line disabled:cursor-not-allowed disabled:opacity-40", className)}>
      {children}
    </button>
  );
}

// "Owner", "Admin" or "Member", from the community and the member's row.
export function roleOf(member, community) {
  if (member.userId === community.creatorId) return "Owner";
  return member.dbRole === "admin" ? "Admin" : "Member";
}
