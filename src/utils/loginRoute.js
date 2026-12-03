const loginRoute = "/login";
const defaultDestination = "/home";

export function loginDestination(next) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return defaultDestination;
  const base = "https://orbit.invalid";
  const url = new URL(next, base);
  if (url.origin !== base || /^\/login\/*$/i.test(url.pathname)) return defaultDestination;
  return url.pathname + url.search + url.hash;
}

export function loginPath({ signup = false, next } = {}) {
  const params = new URLSearchParams();
  if (signup) params.set("mode", "signup");
  const destination = loginDestination(next);
  if (destination !== defaultDestination) params.set("next", destination);
  return params.size ? `${loginRoute}?${params}` : loginRoute;
}
