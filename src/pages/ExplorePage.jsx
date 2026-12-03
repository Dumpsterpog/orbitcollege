import { useSearchParams } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { ExploreScreen } from "../components/Explore.jsx";

export default function ExplorePage() {
  const o = useOrbit();
  const [params, setParams] = useSearchParams();
  const requestedScope = params.get("scope");
  const scope = requestedScope === "clubs" || requestedScope === "communities" ? requestedScope : "all";

  function selectScope(value) {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("scope");
    else next.set("scope", value);
    setParams(next, { replace: true });
    if (value !== "all") o.setExploreTab(value);
  }

  return (
    <ExploreScreen
      scope={scope}
      setScope={selectScope}
      clubs={o.clubs}
      communities={o.communities}
      onOpen={o.setSelectedCommunity}
      joinedIds={o.joinedIds}
      onJoinToggle={(id) => {
        if (!o.user.verified) { o.handleBlocked(); return; }
        o.handleJoinToggle(id);
      }}
      onCreate={o.openCreate}
    />
  );
}
