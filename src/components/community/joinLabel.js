// What a Join button says. A private community is asked to join, and once
// asked it waits for a leader (10 Dec 2026).
export function joinState(club, joinedIds = [], requestedIds = []) {
  const joined = joinedIds.includes(club?.id);
  const requested = !joined && requestedIds.includes(club?.id);
  const isPrivate = club?.privacy === "private";
  const label = joined ? "Joined" : requested ? "Requested" : isPrivate ? "Ask to join" : "Join";
  return { joined, requested, isPrivate, label };
}
