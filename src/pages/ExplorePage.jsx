import { useSearchParams } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { ClubsDirectory } from "../components/explore/ClubsDirectory.jsx";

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
    <ClubsDirectory
      scope={scope}
      setScope={selectScope}
      clubs={o.clubs}
      communities={o.communities}
      onOpen={o.setSelectedCommunity}
      joinedIds={o.joinedIds}
      showingSamples={o.showingSamples}
      onJoin={(c) => {
        if (!c.demo && !o.user.verified) { o.handleBlocked(); return; }
        o.handleJoinToggle(c.id);
      }}
    />
  );
}
