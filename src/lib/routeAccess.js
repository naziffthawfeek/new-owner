export const PUBLIC_PATH_PATTERNS = [
  /^\/$/,
  /^\/explore(?:\/)?$/,
  /^\/categories(?:\/)?$/,
  /^\/business\/[^/]+$/,
  /^\/u\/[^/]+$/,
  /^\/investments\/[^/]+$/,
  /^\/how-it-works(?:\/)?$/,
  /^\/about(?:\/)?$/,
  /^\/help(?:\/)?$/,
  /^\/privacy(?:\/)?$/,
  /^\/terms(?:\/)?$/,
];

export const PROTECTED_PATH_PATTERNS = [
  /^\/list-business(?:\/)?$/,
  /^\/list-investment(?:\/)?$/,
  /^\/dashboard(?:\/.*)?$/,
  /^\/profile(?:\/.*)?$/,
  /^\/admin(?:\/.*)?$/,
];

export function matchesPath(pathname, patterns) {
  return patterns.some((pattern) => pattern.test(pathname));
}

export function isPublicRoute(pathname) {
  return matchesPath(pathname, PUBLIC_PATH_PATTERNS);
}

export function isProtectedRoute(pathname) {
  return matchesPath(pathname, PROTECTED_PATH_PATTERNS);
}

export function getProtectedRouteDecision({
  isAuthenticated,
  isLoadingAuth,
  authChecked,
  authError,
}) {
  if (isLoadingAuth || !authChecked) return "loading";
  if (authError?.type === "user_not_registered") return "user_not_registered";
  if (authError || !isAuthenticated) return "redirect";
  return "allow";
}

export function buildLoginUrl(pathname, search = "") {
  const returnTo = `${pathname}${search}`;
  return `/login?returnTo=${encodeURIComponent(returnTo)}`;
}
