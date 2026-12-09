import { useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Check, Copy, DownloadSimple, ShareNetwork, WhatsappLogo } from "@phosphor-icons/react";
import { pairFor } from "../orbit/EventArt.jsx";
import { Sheet, SoftButton } from "./Sheet.jsx";
import { downloadPoster, inviteLink, inviteMessage, markShared } from "./invite.js";

// Everything a member needs to bring people in: their own link (it credits
// them when someone joins), WhatsApp, the phone's share sheet, the QR code,
// and a poster with the code for a notice board or a story.
export function InviteSheet({ c, uid, onClose, onDone }) {
  const link = inviteLink(c.id, uid);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const qrRef = useRef(null);
  const colours = pairFor(c.id || c.name);
  const message = inviteMessage(c.name, link);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const done = (how) => { markShared(c.id); onDone?.(how); };

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); done("copy"); }
    catch { /* the link is on screen to select by hand */ }
  };
  const share = async () => {
    try { await navigator.share({ title: c.name, text: message, url: link }); done("share"); }
    catch { /* closed the share sheet */ }
  };
  const poster = async () => {
    setBusy(true);
    try {
      await downloadPoster({ name: c.name, category: c.category, members: c.members, colours, qrCanvas: qrRef.current, link });
      done("poster");
    } finally { setBusy(false); }
  };

  return (
    <Sheet title={`Invite people to ${c.name}`} onClose={onClose}
      sub={uid ? "Anyone who joins from your link counts as someone you brought in." : "Share the link, or put the code where people will see it."}>
      <div className="flex items-center gap-5 rounded-[22px] p-4" style={{ background: colours.bg, color: colours.ink }}>
        <span className="shrink-0 rounded-2xl bg-white p-2.5">
          <QRCodeSVG value={link} size={112} />
        </span>
        <div className="min-w-0">
          <p className="font-display text-[22px] font-bold leading-tight">{c.name}</p>
          <p className="mt-1 text-[13px] opacity-80">Point a phone camera at the code to open it.</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full bg-bg-sunken py-1.5 pl-4 pr-1.5">
        <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Invite link"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink-2 outline-none" />
        <button type="button" onClick={copy}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-solid px-4 text-[13px] font-bold text-solid-ink transition-colors hover:bg-solid-press">
          {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}{copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <SoftButton onClick={() => { window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener"); done("whatsapp"); }}
          className={canShare ? "" : "col-span-2"}>
          <WhatsappLogo size={18} weight="fill" className="text-[#1FA855]" />Send on WhatsApp
        </SoftButton>
        {canShare && <SoftButton onClick={share}><ShareNetwork size={18} weight="bold" />Share</SoftButton>}
        <SoftButton onClick={poster} disabled={busy} className="col-span-2">
          <DownloadSimple size={18} weight="bold" />{busy ? "Making the poster…" : "Download a poster with the code"}
        </SoftButton>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
        The poster fits a story or an A4 sheet: print it for the notice board, the canteen or your hostel floor.
      </p>

      {/* The code at full size for the poster, never shown. */}
      <div className="hidden" aria-hidden="true">
        <QRCodeCanvas value={link} size={704} level="M" ref={qrRef} />
      </div>
    </Sheet>
  );
}
