import { useNavigate } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { HomeDashboard } from "../components/home/HomeDashboard.jsx";
import { useOpenEvent } from "../utils/useOpenEvent.js";

export default function HomePage() {
  const navigate = useNavigate();
  const o = useOrbit();
  const openEvent = useOpenEvent();

  return (
    <HomeDashboard
      user={o.user}
      verified={o.user.verified}
      events={o.events}
      clubs={o.dbCommunities}
      joinedIds={o.joinedIds}
      registeredIds={o.registeredEventIds}
      showingSamples={o.showingSamples}
      onOpenEvent={openEvent}
      onOpenClub={o.setSelectedCommunity}
      onJoinClub={(c) => {
        if (c.demo) { o.handleJoinToggle(c.id); return; }
        if (!o.user.verified) { o.handleBlocked(); return; }
        o.handleJoinToggle(c.id);
      }}
      onSearch={o.openSearch}
      onExplore={() => navigate("/explore/MUJ")}
      onFindClubs={() => navigate("/communities")}
      onSignIn={o.goToInitialPage}
    />
  );
}
