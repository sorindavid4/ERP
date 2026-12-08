import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import { createServer } from "vite";

test("Cutting RTK Query integration uses the API routes, cookie credentials and CSRF token", async () => {
  const server = await createServer({ configFile: false, cacheDir: "node_modules/.tmp/cutting-api-tests", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: "custom" });
  const originalFetch = globalThis.fetch;
  const OriginalRequest = globalThis.Request;
  const calls = [];
  let rejectSave = false;
  let rejectCsrf = false;
  let store;
  let api;
  const available = [{ carcassId: "carcass-a", slaughterId: "slaughter-a", slaughterLotNumber: "S-1", slaughterDate: "2026-10-17", initialWeight: 80, availableWeight: 40 }];
  globalThis.Request = class extends OriginalRequest {
    constructor(input, init) {
      super(typeof input === "string" ? new URL(input, "http://localhost:5173") : input, init);
    }
  };
  globalThis.fetch = async (input, init) => {
    const request = input instanceof OriginalRequest ? input : new globalThis.Request(input, init);
    const body = request.method === "POST" ? await request.json() : null;
    calls.push({ path: new URL(request.url).pathname, method: request.method, credentials: request.credentials, csrf: request.headers.get("X-CSRF-TOKEN"), body });
    if (new URL(request.url).pathname === "/api/auth/csrf") return Response.json({ token: "csrf-test-token" }, { status: rejectCsrf ? 400 : 200 });
    if (request.method === "POST") return rejectSave ? Response.json({ message: "Stoc insuficient" }, { status: 400 }) : Response.json({ id: "cutting-created" }, { status: 201 });
    return Response.json(available);
  };
  try {
    ({ cuttingsApi: api } = await server.ssrLoadModule("/src/features/cuttings/cuttingsApi.ts"));
    store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: getDefault => getDefault().concat(api.middleware) });
    const query = store.dispatch(api.endpoints.getAvailableCuttingCarcasses.initiate());
    assert.deepEqual(await query.unwrap(), available);
    const body = { cuttingDate: "2026-10-17T12:00:00Z", notes: null, carcasses: [{ carcassId: "carcass-a", weight: 40 }], outputs: [{ productId: "product-kg", quantity: 25, weight: null }] };
    assert.deepEqual(await store.dispatch(api.endpoints.createCutting.initiate(body)).unwrap(), { id: "cutting-created" });
    assert.ok(calls.some(call => call.path === "/api/cuttings/available-carcasses" && call.method === "GET" && call.credentials === "same-origin"));
    assert.ok(calls.some(call => call.path === "/api/auth/csrf" && call.credentials === "same-origin"));
    const post = calls.find(call => call.method === "POST");
    assert.equal(post.path, "/api/cuttings");
    assert.equal(post.credentials, "same-origin");
    assert.equal(post.csrf, "csrf-test-token");
    assert.deepEqual(post.body, body);
    rejectSave = true;
    await assert.rejects(store.dispatch(api.endpoints.createCutting.initiate(body)).unwrap(), error => error.status === 400 && error.data.message === "Stoc insuficient");
    const postsBeforeCsrfFailure = calls.filter(call => call.method === "POST").length;
    rejectCsrf = true;
    await assert.rejects(store.dispatch(api.endpoints.createCutting.initiate(body)).unwrap(), error => error.status === "CUSTOM_ERROR");
    assert.equal(calls.filter(call => call.method === "POST").length, postsBeforeCsrfFailure);
    query.unsubscribe();
  } finally {
    if (store && api) store.dispatch(api.util.resetApiState());
    globalThis.fetch = originalFetch;
    globalThis.Request = OriginalRequest;
    await server.close();
  }
});
