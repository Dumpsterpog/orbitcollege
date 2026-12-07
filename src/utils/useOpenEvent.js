import { useNavigate } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";

// Opening an event: its chat once you are registered and it has one, its own
// page otherwise. One rule for every card in the app.
export function useOpenEvent() {
  const navigate = useNavigate();
  const o = useOrbit();
  return (e) => {
    if (!e) return;
    const registered = o.registeredEventIds.includes(e.id);
    const c = registered && e.linkedCommunityId && o.dbCommunities.find((x) => x.id === e.linkedCommunityId);
    if (c) o.setSelectedCommunity(c);
    else navigate(`/events/${e.id}/register`);
  };
}
