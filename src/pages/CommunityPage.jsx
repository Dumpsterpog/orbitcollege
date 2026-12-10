import { useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { CommunityView } from "../components/community/CommunityView.jsx";
import { rememberInvite } from "../components/community/invite.js";
import { EmptyState } from "../components/EmptyState.jsx";
import { Button } from "../components/ui/Primitives.jsx";

// A community's address is /c/<id>. Shared links used to be /c/<name>-<id>
// (helpers.handleFor), which this page could not find; both work now.
const findCommunity = (all, key) =>
  all.find((x) => x.id === key) || all.find((x) => key.endsWith(`-${x.id}`)) || null;

export default function CommunityPage() {
  const { communityId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const o = useOrbit();

  const c = findCommunity(o.allGroups, communityId);

  // An invite link (?ref=<uid>) is remembered for this community, so the join
  // that follows, even after signing in, credits whoever sent it.
  const ref = params.get("ref");
  useEffect(() => {
    if (c && ref && ref !== o.authUser?.id) rememberInvite(c.id, ref);
  }, [c, ref, o.authUser?.id]);

  // Communities arrive from a live subscription, so a direct hit on this URL
  // renders before the list exists. That is loading, not missing.
  if (!c) {
    return o.allGroups.length === 0 ? (
      <div className="flex-1 grid place-items-center">
        <span className="w-6 h-6 rounded-full border-2 border-ink border-t-transparent animate-spin" />
      </div>
    ) : (
      <EmptyState
        icon="search_off"
        title="Community not found"
        body="It may have been deleted, or the link is wrong."
        action={<Button tone="blue" onClick={() => navigate("/communities")}>Browse communities</Button>}
      />
    );
  }

  const eventForCommunity = o.events.find((e) => e.linkedCommunityId === c.id) || null;

  return (
    <CommunityView
      key={c.id}
      c={c}
      event={eventForCommunity}
      registered={!!eventForCommunity && o.registeredEventIds.includes(eventForCommunity.id)}
      pass={eventForCommunity ? o.myPasses.find((p) => p.eventId === eventForCommunity.id) || null : null}
      onRegisterEvent={(e) => navigate("/events/" + e.id + "/register")}
      joined={o.joinedIds.includes(c.id)}
      requested={(o.requestedIds || []).includes(c.id)}
      onJoinToggle={o.handleJoinToggle}
      onClose={() => (window.history.length > 1 ? navigate(-1) : navigate("/communities"))}
      onReport={() => o.setReportTarget(c.name)}
      verified={o.user.verified}
      onBlocked={o.handleBlocked}
      onUpdate={o.handleUpdateCommunity}
      onDelete={o.handleDeleteCommunity}
      interests={o.user.interests}
      authUserId={o.authUser?.id}
      myName={o.user.name}
    />
  );
}
