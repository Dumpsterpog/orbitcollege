import { useState } from "react";
import * as db from "../../lib/db.js";
import { Sheet, SoftButton, SolidButton } from "./Sheet.jsx";
import { AccessPicker, CategoryPicker, FIELD, FieldLabel, PhotoPicker, RulesEditor } from "./communityForm.jsx";

// The owner's and admins' settings for a community. Deleting it is the
// owner's alone (the rules hold that too).
export function ManageSheet({ c, uid, owner, onSave, onDelete, onClose }) {
  const [name, setName] = useState(c.name);
  const [desc, setDesc] = useState(c.desc === "No description yet." ? "" : c.desc || "");
  const [category, setCategory] = useState(c.category);
  const [rules, setRules] = useState(c.rules || []);
  const [cover, setCover] = useState(c.coverUrl ? { url: c.coverUrl } : null);
  const [avatar, setAvatar] = useState(c.avatarUrl ? { url: c.avatarUrl } : null);
  const [leadersOnly, setLeadersOnly] = useState(!!c.postsAdminOnly);
  const [privacy, setPrivacy] = useState(c.privacy === "private" ? "private" : "public");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  const save = async () => {
    if (name.trim().length < 3) { setError("The name needs at least 3 letters."); return; }
    setBusy(true); setError("");
    try {
      const updates = {
        desc: desc.trim() || "No description yet.",
        category, tags: [category], postsAdminOnly: leadersOnly, privacy,
        rules: rules.filter((r) => r.title?.trim()).map((r) => ({ title: r.title.trim(), body: (r.body || "").trim() })),
      };
      // Renaming is the owner's: the rules treat the name as part of what
      // identifies a community.
      if (owner) updates.name = name.trim();
      if (cover?.file) updates.coverUrl = (await db.uploadImage("community-media", cover.file, uid, "banner")).url;
      if (avatar?.file) updates.avatarUrl = (await db.uploadImage("community-avatars", avatar.file, uid, "avatar")).url;
      await onSave(updates);
      onClose();
    } catch (err) {
      setError(err?.message || "That did not save. Try again.");
    } finally { setBusy(false); }
  };

  return (
    <Sheet title={`Manage ${c.name}`} onClose={onClose} width="sm:max-w-[560px]"
      footer={(
        <div className="flex items-center justify-end gap-2">
          {error && <p className="mr-auto text-[13px] text-danger">{error}</p>}
          <SoftButton onClick={onClose} className="h-10">Cancel</SoftButton>
          <SolidButton onClick={save} disabled={busy} className="h-10">{busy ? "Saving…" : "Save"}</SolidButton>
        </div>
      )}>
      <div className="space-y-6">
        <PhotoPicker seed={c.id} name={name} cover={cover} avatar={avatar} onCover={setCover} onAvatar={setAvatar} />
        {owner && (
          <div>
            <FieldLabel htmlFor="m-name">Name</FieldLabel>
            <input id="m-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={`${FIELD} h-11`} />
          </div>
        )}
        <div>
          <FieldLabel htmlFor="m-desc" hint="What happens here and who it is for.">Description</FieldLabel>
          <textarea id="m-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} maxLength={600}
            className={`${FIELD} resize-none py-3 leading-relaxed`} />
        </div>
        <div>
          <FieldLabel>Category</FieldLabel>
          <CategoryPicker value={category} onChange={setCategory} />
        </div>
        <div>
          <FieldLabel hint="Shown on the page, in order.">Rules</FieldLabel>
          <RulesEditor rules={rules} onChange={setRules} />
        </div>
        <div className="border-t border-line pt-5">
          <AccessPicker privacy={privacy} onPrivacy={setPrivacy} leadersOnly={leadersOnly} onLeadersOnly={setLeadersOnly} />
          {privacy === "private" && c.privacy !== "private" && (
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-2">Everyone already in stays in. From now on, new people ask and you let them in from the Members tab.</p>
          )}
          {privacy === "public" && c.privacy === "private" && (
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-2">Anyone will be able to join with one tap. People who already asked can still be let in from the Members tab.</p>
          )}
        </div>
        {owner && (
          <div className="border-t border-line pt-5">
            {!confirm ? (
              <button type="button" onClick={() => setConfirm(true)} className="text-[13.5px] font-semibold text-danger hover:underline">
                Delete {c.name}
              </button>
            ) : (
              <div className="rounded-2xl bg-danger-wash p-4">
                <p className="text-[13.5px] leading-relaxed text-ink">This deletes {c.name} for everyone, with all its posts, chat and members. It cannot be undone.</p>
                <div className="mt-3 flex gap-2">
                  <SoftButton onClick={() => setConfirm(false)} className="h-9 bg-bg-raised">Keep it</SoftButton>
                  <button type="button" onClick={onDelete} className="h-9 rounded-full bg-danger px-4 text-[13.5px] font-bold text-white">Delete it</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Sheet>
  );
}
