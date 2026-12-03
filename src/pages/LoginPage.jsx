import { useRef } from "react";
import { Navigate, useNavigate, useOutletContext, useSearchParams } from "react-router-dom";
import { Onboarding } from "../components/Onboarding.jsx";
import { FONT_IMPORT } from "../data/constants.js";
import { loginDestination, loginPath } from "../utils/loginRoute.js";

export default function LoginPage() {
  const { authUser, onDone, onGuest } = useOutletContext();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const signingIn = useRef(false);
  const destination = loginDestination(params.get("next"));
  const signup = params.get("mode") === "signup";

  // An active form finishes its profile work before leaving. An existing
  // session or a Google redirect callback can return directly to the app.
  if (authUser && !signingIn.current) return <Navigate to={destination} replace />;

  return (
    <div className="orbit-auth-page">
      <style>{FONT_IMPORT}</style>
      <Onboarding
        key={signup ? "signup" : "signin"}
        signup={signup}
        switchModeTo={loginPath({ signup: !signup, next: destination })}
        onSignInStart={() => { signingIn.current = true; }}
        onDone={(name, interests) => {
          onDone(name, interests);
          navigate(destination, { replace: true });
        }}
        onGuest={() => {
          onGuest();
          navigate(destination, { replace: true });
        }}
      />
    </div>
  );
}
