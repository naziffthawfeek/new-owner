import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Vercel serves the Vite SPA from index.html", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(config.buildCommand, "npm run build");
  assert.equal(config.outputDirectory, "dist");
  assert.equal(config.framework, "vite");
  assert.deepEqual(config.routes, [
    { handle: "filesystem" },
    { src: "/(.*)", dest: "/index.html" },
  ]);
});

test("Supabase browser client retains URL hash session detection", async () => {
  const source = await readFile(
    new URL("../src/lib/supabaseClient.js", import.meta.url),
    "utf8",
  );
  assert.match(source, /detectSessionInUrl:\s*true/);
  assert.match(source, /persistSession:\s*true/);
  assert.match(source, /autoRefreshToken:\s*true/);
});

test("Auth provider restores and observes Supabase sessions", async () => {
  const source = await readFile(
    new URL("../src/lib/AuthContext.jsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /onAuthStateChange/);
  assert.match(source, /INITIAL_SESSION/);
  assert.match(source, /SIGNED_OUT/);
  assert.match(source, /TOKEN_REFRESHED/);
  assert.match(source, /supabase\.auth\.getSession/);
  assert.match(source, /supabase\.auth\.signOut/);
  assert.doesNotMatch(source, /localStorage\.setItem/);
  assert.doesNotMatch(source, /sessionStorage\.setItem/);
});
