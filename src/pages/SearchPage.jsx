import { useNavigate } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { SearchOverlay } from "../components/SearchOverlay.jsx";
import { useOpenEvent } from "../utils/useOpenEvent.js";

export default function SearchPage() {
  const navigate = useNavigate();
  const o = useOrbit();
  const openEvent = useOpenEvent();
  return (
    <SearchOverlay
      communities={o.allGroups}
      events={o.events}
      onOpen={o.setSelectedCommunity}
      onOpenEvent={openEvent}
      onClose={() => (window.history.length > 1 ? navigate(-1) : navigate("/home"))}
    />
  );
}
