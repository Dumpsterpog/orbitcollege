import { useOrbit } from "../context/OrbitContext.jsx";
import { ExploreEvents } from "../components/explore/ExploreEvents.jsx";
import { useOpenEvent } from "../utils/useOpenEvent.js";

export default function EventsPage() {
  const o = useOrbit();
  const openEvent = useOpenEvent();
  return (
    <ExploreEvents
      events={o.events}
      registeredIds={o.registeredEventIds}
      onOpen={openEvent}
      showingSamples={o.showingSamples}
    />
  );
}
