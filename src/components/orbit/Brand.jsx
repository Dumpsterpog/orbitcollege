import { cx } from "../ui/Primitives.jsx";

export function OrbitMark({ size = 32, className }) {
  return (
    <span
      className={cx("grid shrink-0 place-items-center rounded-[10px] bg-[#141416] ring-1 ring-white/10", className)}
      style={{ width: size, height: size, borderRadius: size * 0.31 }}
    >
      <img src="/orbitcollege.png" alt="" width={size * 0.75} height={size * 0.75} className="object-contain" style={{ width: size * 0.75, height: size * 0.75 }} />
    </span>
  );
}

export function Wordmark({ className, size = 21 }) {
  return (
    <span className={cx("font-display font-bold tracking-[-0.03em] text-ink", className)} style={{ fontSize: size }}>
      orbit<span className="text-accent">.</span>
    </span>
  );
}
