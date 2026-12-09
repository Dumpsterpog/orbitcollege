import { useNavigate } from "react-router-dom";
import { useOrbit } from "../context/OrbitContext.jsx";
import { RequestCommunity } from "../components/community/RequestCommunity.jsx";

// /create: students ask for a community here, and an Orbit admin approves it
// (components/community/RequestCommunity.jsx). Creating one directly stays
// admin-only in firestore.rules.
export default function CreateCommunityPage() {
  const navigate = useNavigate();
  const o = useOrbit();
  return (
    <RequestCommunity
      uid={o.authUser?.id || null}
      verified={o.user.verified}
      myName={o.user.name}
      onBlocked={o.handleBlocked}
      onSignIn={o.goToInitialPage}
      onBack={() => navigate("/communities")}
      onOpenCommunity={(id) => navigate(`/c/${id}`)}
    />
  );
}
