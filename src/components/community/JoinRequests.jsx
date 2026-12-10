import { useState } from "react";
import { Check, X } from "@phosphor-icons/react";
import { Avatar } from "../ui/Primitives.jsx";

// Requests to join a private community, for its leaders (10 Dec 2026).
// Approving writes the member row and removes the request in one batch
// (db.approveJoinRequest); declining removes the request.
export function JoinRequests({ c, requests, onApprove, onDecline }) {
  const [busy, setBusy] = useState(null);
  if (!requests.length) {
    return c.privacy === "private" ? (
      <section className="rounded-[22px] bg-bg-raised px-5 py-4 shadow-[0_0_0_1px_rgb(var(--line))]">
        <p className="text-[14px] text-ink-2">No one is waiting to join. New requests show up here.</p>
      </section>
    ) : null;
  }
  const act = async (fn, r) => {
    setBusy(r.userId);
    try { await fn(r); } finally { setBusy(null); }
  };
  return (
    <section className="rounded-[22px] bg-bg-raised p-4 shadow-[0_0_0_1px_rgb(var(--line))]">
      <h3 className="mb-1 px-2 font-display text-[17px] font-bold text-ink">
        Asking to join <span className="ml-1 text-[13px] font-semibold text-ink-3 tabular">{requests.length}</span>
      </h3>
      {requests.map((r) => (
        <div key={r.userId} className="flex items-center gap-3 rounded-2xl px-2 py-2">
          <Avatar name={r.name} size={38} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold text-ink">{r.name}</p>
            <p className="truncate text-[12.5px] text-ink-2">
              {r.note || (r.createdAt ? `Asked ${r.createdAt.toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : "Waiting")}
            </p>
          </div>
          <button type="button" disabled={busy === r.userId} onClick={() => act(onDecline, r)} aria-label={`Decline ${r.name}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-danger-wash hover:text-danger disabled:opacity-50">
            <X size={17} weight="bold" />
          </button>
          <button type="button" disabled={busy === r.userId} onClick={() => act(onApprove, r)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-solid px-4 text-[13px] font-bold text-solid-ink transition-colors hover:bg-solid-press disabled:opacity-50">
            <Check size={15} weight="bold" />Let in
          </button>
        </div>
      ))}
    </section>
  );
}
