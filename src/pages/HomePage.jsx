import { useNavigate } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { EventsScreen } from "../components/Events.jsx";

export default function HomePage() {
  const navigate = useNavigate();
  const o = useOrbit();

  return (
    <EventsScreen
      home
      onSearch={o.openSearch}
      onExplore={() => navigate("/explore/MUJ")}
      joinedCommunities={o.joinedCommunities}
      onOpenCommunity={o.setSelectedCommunity}
      onFindCommunities={() => navigate("/communities")}
      events={o.events}
      registeredEventIds={o.registeredEventIds}
      passes={o.myPasses}
      onOpenPass={(p) => navigate(`/events/${p.eventId}/register`)}
      onRegister={(e) => navigate(`/events/${e.id}/register`)}
      onOpenEvent={(e) => {
        const c = e.linkedCommunityId && o.dbCommunities.find((x) => x.id === e.linkedCommunityId);
        if (c) o.setSelectedCommunity(c);
        else navigate(`/events/${e.id}/register`);
      }}
    />
  );
}
