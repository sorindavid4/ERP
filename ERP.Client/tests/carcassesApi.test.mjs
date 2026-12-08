import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import { createServer } from "vite";

test("carcass API supports paginated status filters, details, PUT, DELETE and backend conflicts", async () => {
  const server = await createServer({ configFile: false, cacheDir: "node_modules/.tmp/carcass-api-tests", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  const originalFetch = globalThis.fetch;
  const OriginalRequest = globalThis.Request;
  const calls = [];
  const carcass = { id: "carcass-a", price: 1250.50, weight: 80, headWeight: 5, legsWeight: 2, jowlWeight: 3, organsWeight: 4 };
  const detail = { ...carcass, slaughterOrigins: [], consumptions: [] };
  let rejectWrite = false;
  let store;
  let api;
  globalThis.Request = class extends OriginalRequest {
    constructor(input, init) {
      super(typeof input === "string" ? new URL(input, "http://localhost:5173") : input, init);
    }
  };
  globalThis.fetch = async input => {
    const url = new URL(input.url ?? input, "http://localhost:5173");
    if (url.pathname === "/api/auth/csrf") return Response.json({ token: "csrf-test" });
    const method = input.method ?? "GET";
    calls.push({ url, method, credentials: input.credentials, csrf: input.headers.get("X-CSRF-TOKEN"), body: method === "PUT" ? await input.json() : null });
    if (method !== "GET") return rejectWrite ? Response.json({ message: "Carcasa este utilizată." }, { status: 409 }) : new Response(null, { status: 204 });
    return Response.json(url.pathname.endsWith("/carcass-a") ? detail : { items: [carcass], totalCount: 26, page: 2, pageSize: 25 });
  };
  try {
    ({ carcassesApi: api } = await server.ssrLoadModule("/src/features/carcasses/carcassesApi.ts"));
    store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: getDefault => getDefault().concat(api.middleware) });
    const list = store.dispatch(api.endpoints.getCarcasses.initiate({ page: 2, pageSize: 25, carcassStatus: 1, slaughterLotNumber: "S 1" }));
    assert.equal((await list.unwrap()).totalCount, 26);
    const query = calls[0].url;
    assert.equal(query.pathname, "/api/carcasses");
    assert.equal(query.searchParams.get("page"), "2");
    assert.equal(query.searchParams.get("carcassStatus"), "1");
    assert.equal(query.searchParams.get("slaughterLotNumber"), "S 1");
    const details = store.dispatch(api.endpoints.getCarcassById.initiate("carcass-a"));
    assert.deepEqual(await details.unwrap(), detail);
    const { id, ...body } = carcass;
    await store.dispatch(api.endpoints.updateCarcass.initiate({ id, body })).unwrap();
    const put = calls.find(call => call.method === "PUT");
    assert.deepEqual(put.body, body);
    assert.equal(put.url.pathname, "/api/carcasses/carcass-a");
    assert.equal(put.csrf, "csrf-test");
    assert.equal(put.credentials, "same-origin");
    rejectWrite = true;
    await assert.rejects(store.dispatch(api.endpoints.deleteCarcass.initiate(id)).unwrap(), error => error.status === 409 && error.data.message === "Carcasa este utilizată.");
    rejectWrite = false;
    await store.dispatch(api.endpoints.deleteCarcass.initiate(id)).unwrap();
    const deletion = calls.find(call => call.method === "DELETE");
    assert.equal(deletion.url.pathname, "/api/carcasses/carcass-a");
    assert.equal(deletion.csrf, "csrf-test");
    list.unsubscribe();
    details.unsubscribe();
  } finally {
    if (store && api) store.dispatch(api.util.resetApiState());
    globalThis.fetch = originalFetch;
    globalThis.Request = OriginalRequest;
    await server.close();
  }
});
