import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import { createServer } from "vite";

test("admin invitations send cookie credentials, CSRF and token intact, and expose forbidden and expired responses", async () => {
  const server = await createServer({ configFile: false, cacheDir: "node_modules/.tmp/admin-api-tests", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  const originalFetch = globalThis.fetch;
  const OriginalRequest = globalThis.Request;
  let status = 200;
  const calls = [];
  let store;
  let api;
  globalThis.Request = class extends OriginalRequest {
    constructor(input, init) { super(typeof input === "string" ? new URL(input, "http://localhost") : input, init); }
  };
  globalThis.fetch = async input => {
    const url = new URL(input.url ?? input, "http://localhost");
    if (url.pathname === "/api/auth/csrf") return Response.json({ token: "csrf-test" });
    calls.push({ path: url.pathname, method: input.method, credentials: input.credentials, csrf: input.headers.get("X-CSRF-TOKEN"), body: input.method === "POST" ? await input.json() : undefined });
    return Response.json(status === 200 ? { message: "ok" } : { message: "rejected" }, { status });
  };
  try {
    ({ adminsApi: api } = await server.ssrLoadModule("/src/features/auth/adminsApi.ts"));
    store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: getDefault => getDefault().concat(api.middleware) });
    await store.dispatch(api.endpoints.inviteAdmin.initiate({ email: "admin@example.com" })).unwrap();
    assert.deepEqual(calls[0], { path: "/api/admins/invitations", method: "POST", credentials: "same-origin", csrf: "csrf-test", body: { email: "admin@example.com" } });
    const acceptance = { email: "admin+test@example.com", token: "token+/=", password: "SecurePassword123!" };
    await store.dispatch(api.endpoints.acceptAdminInvitation.initiate(acceptance)).unwrap();
    assert.deepEqual(calls[1].body, acceptance);
    assert.equal(calls[1].path, "/api/admins/invitations/accept");
    assert.equal(calls[1].csrf, "csrf-test");
    status = 403;
    await assert.rejects(store.dispatch(api.endpoints.inviteAdmin.initiate({ email: "other@example.com" })).unwrap(), error => error.status === 403);
    status = 400;
    await assert.rejects(store.dispatch(api.endpoints.acceptAdminInvitation.initiate(acceptance)).unwrap(), error => error.status === 400 && error.data.message === "rejected");
  } finally {
    if (store && api) store.dispatch(api.util.resetApiState());
    globalThis.fetch = originalFetch;
    globalThis.Request = OriginalRequest;
    await server.close();
  }
});
