// Invite links for a community (9 Dec 2026).
//
// A member's link is the community's address with ?ref=<their uid>. Opening it
// remembers the ref for that community on this device for two weeks, and the
// join that follows writes it to the new member's row as invitedBy (the rules
// refuse anything but someone else's id). That is what the page's "brought N
// people" and the members tab's top inviters count.

const KEY = (id) => `orbit_ref_${id}`;
const SHARED = (id) => `orbit_shared_${id}`;
const TWO_WEEKS = 14 * 24 * 3600e3;

export function inviteLink(communityId, uid) {
  const url = new URL(`/c/${communityId}`, window.location.origin);
  if (uid) url.searchParams.set("ref", uid);
  return url.toString();
}

export function rememberInvite(communityId, ref) {
  if (!communityId || !ref || !/^[A-Za-z0-9_-]{6,128}$/.test(ref)) return;
  try { localStorage.setItem(KEY(communityId), JSON.stringify({ ref, at: Date.now() })); } catch { /* private mode */ }
}

export function inviteFor(communityId) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY(communityId)) || "null");
    if (!saved?.ref || Date.now() - saved.at > TWO_WEEKS) return null;
    return saved.ref;
  } catch { return null; }
}

export function forgetInvite(communityId) {
  try { localStorage.removeItem(KEY(communityId)); } catch { /* private mode */ }
}

// Whether this device has shared the community yet, for the leaders' checklist.
export function markShared(communityId) {
  try { localStorage.setItem(SHARED(communityId), "1"); } catch { /* private mode */ }
}
export function hasShared(communityId) {
  try { return localStorage.getItem(SHARED(communityId)) === "1"; } catch { return false; }
}

export function inviteMessage(name, link) {
  return `Join ${name} on Orbit, MUJ's campus app: ${link}`;
}

// A poster for a notice board or a story: the community's name, its category
// and a QR code that opens the invite link. Drawn on a canvas and saved as a
// PNG; qrCanvas is the QRCodeCanvas the invite sheet renders off screen.
export async function downloadPoster({ name, category, members, colours, qrCanvas, link }) {
  const W = 1080, H = 1350, PAD = 88;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const display = "'Bricolage Grotesque Variable', 'Bricolage Grotesque', 'Inter Variable', system-ui, sans-serif";
  const sans = "'Inter Variable', Inter, system-ui, sans-serif";
  try { await Promise.all([document.fonts.load(`700 120px ${display}`), document.fonts.load(`600 36px ${sans}`)]); } catch { /* system font */ }

  ctx.fillStyle = colours.bg;
  ctx.fillRect(0, 0, W, H);

  // The orbit rings in the corner, as on the community's card.
  ctx.save();
  ctx.strokeStyle = colours.ring;
  ctx.lineWidth = 6;
  ctx.translate(W - 120, 170);
  ctx.rotate(-0.42);
  ctx.beginPath(); ctx.ellipse(0, 0, 300, 116, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 182, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = colours.ink;
  ctx.font = `700 34px ${sans}`;
  ctx.fillText("ORBIT  ·  MUJ", PAD, PAD + 20);

  // The name, wrapped to at most three lines at the largest size that fits.
  let size = 132;
  let lines = [];
  const wrap = () => {
    ctx.font = `800 ${size}px ${display}`;
    lines = [];
    let line = "";
    for (const word of String(name).split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > W - PAD * 2 && line) { lines.push(line); line = word; } else line = next;
    }
    if (line) lines.push(line);
  };
  wrap();
  while ((lines.length > 3 || lines.some((l) => ctx.measureText(l).width > W - PAD * 2)) && size > 64) { size -= 8; wrap(); }
  let y = 360;
  lines.forEach((l) => { ctx.fillText(l, PAD, y); y += size * 1.02; });

  ctx.globalAlpha = 0.78;
  ctx.font = `600 38px ${sans}`;
  const meta = [category, members ? `${members.toLocaleString()} ${members === 1 ? "member" : "members"}` : null].filter(Boolean).join("  ·  ");
  ctx.fillText(meta, PAD, y + 18);
  ctx.globalAlpha = 1;

  // The code on a white card, so it scans on every colour.
  const card = 420, cx = PAD, cy = H - PAD - card;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.roundRect(cx, cy, card, card, 36); ctx.fill();
  if (qrCanvas) ctx.drawImage(qrCanvas, cx + 34, cy + 34, card - 68, card - 68);

  ctx.fillStyle = colours.ink;
  ctx.font = `800 64px ${display}`;
  ctx.fillText("Scan to join", cx + card + 56, cy + 150);
  ctx.font = `500 34px ${sans}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText("Open your camera and", cx + card + 56, cy + 216);
  ctx.fillText("point it at the code.", cx + card + 56, cy + 258);
  ctx.font = `600 26px ${sans}`;
  const short = link.replace(/^https?:\/\//, "").replace(/\?.*$/, "");
  ctx.fillText(short, cx + card + 56, cy + card - 12);
  ctx.globalAlpha = 1;

  const a = document.createElement("a");
  a.download = `${String(name).replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") || "orbit"}-poster.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
