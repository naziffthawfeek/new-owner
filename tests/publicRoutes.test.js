import test from "node:test";
import assert from "node:assert/strict";
import {
  isPublicRoute,
  isProtectedRoute,
  getProtectedRouteDecision,
  buildLoginUrl,
} from "../src/lib/routeAccess.js";

test("unauthenticated visitors are allowed on public marketplace routes", () => {
  for (const pathname of [
    "/",
    "/explore",
    "/categories",
    "/business/listing-123",
    "/u/seller-name",
    "/investments/opportunity-123",
  ]) {
    assert.equal(isPublicRoute(pathname), true, pathname);
  }
});

test("protected marketplace paths require authentication", () => {
  for (const pathname of [
    "/list-business",
    "/list-investment",
    "/dashboard",
    "/dashboard/listings",
    "/dashboard/saved",
    "/profile",
    "/profile/edit",
    "/admin",
    "/admin/settings",
  ]) {
    assert.equal(isProtectedRoute(pathname), true, pathname);
  }

  for (const pathname of [
    "/explore",
    "/categories",
    "/business/listing-123",
    "/u/seller-name",
    "/investments/opportunity-123",
  ]) {
    assert.equal(isProtectedRoute(pathname), false, pathname);
  }
});

test("protected route guard redirects unauthenticated users and preserves authenticated access", () => {
  const unauthenticated = getProtectedRouteDecision({
    isAuthenticated: false,
    isLoadingAuth: false,
    authChecked: true,
    authError: null,
  });
  assert.equal(unauthenticated, "redirect");

  const authenticated = getProtectedRouteDecision({
    isAuthenticated: true,
    isLoadingAuth: false,
    authChecked: true,
    authError: null,
  });
  assert.equal(authenticated, "allow");

  const loading = getProtectedRouteDecision({
    isAuthenticated: false,
    isLoadingAuth: true,
    authChecked: false,
    authError: null,
  });
  assert.equal(loading, "loading");
});

test("login redirects preserve the protected destination and query", () => {
  assert.equal(
    buildLoginUrl("/explore", "?q=seller"),
    "/login?returnTo=%2Fexplore%3Fq%3Dseller",
  );
  assert.equal(
    buildLoginUrl("/business/listing-123"),
    "/login?returnTo=%2Fbusiness%2Flisting-123",
  );
  assert.equal(
    buildLoginUrl("/dashboard/inquiries/123"),
    "/login?returnTo=%2Fdashboard%2Finquiries%2F123",
  );
});
