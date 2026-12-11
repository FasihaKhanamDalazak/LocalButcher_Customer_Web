// Run: npm test
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { api, saveTokens } from "./api.ts";

const store = new Map();
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
});
const json = (status, body) => new Response(JSON.stringify(body), { status });

// Fake backend: only the "new" access token is accepted.
let refreshes, refreshStatus;
globalThis.fetch = async (url, init) => {
  if (url.endsWith("/auth/refresh")) {
    refreshes++;
    return json(refreshStatus, { data: { accessToken: "new", refreshToken: "r2" } });
  }
  return new Headers(init.headers).get("Authorization") === "Bearer new" ? json(200, { data: "ok" }) : json(401, {});
};

beforeEach(() => {
  store.clear();
  refreshes = 0;
  refreshStatus = 200;
});

test("expired token: parallel calls share one refresh", async () => {
  saveTokens("old", "r1");
  assert.deepEqual(await Promise.all([api("/a"), api("/b")]), ["ok", "ok"]);
  assert.equal(refreshes, 1);
});

test("rejected refresh logs out", async () => {
  saveTokens("old", "r1");
  refreshStatus = 401;
  await assert.rejects(api("/a"), { code: "SESSION_EXPIRED" });
  assert.equal(store.size, 0);
});

test("server fault during refresh keeps the session", async () => {
  saveTokens("old", "r1");
  refreshStatus = 500;
  await assert.rejects(api("/a"), { status: 500 });
  assert.equal(store.size, 2);
});

test("guest gets login required, no refresh", async () => {
  await assert.rejects(api("/a"), { code: "LOGIN_REQUIRED" });
  assert.equal(refreshes, 0);
});
