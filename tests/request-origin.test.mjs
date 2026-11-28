import test from "node:test";
import assert from "node:assert/strict";
import { sameOriginRequest } from "../lib/server/request-origin.mjs";

test("temporary preview grants only its exact HTTPS host and same origin", () => {
  const origin = "https://preview.example";
  const headers = (host, value) => new Headers({host, ...(value ? {origin: value} : {})});
  assert.equal(sameOriginRequest(headers("preview.example", origin), true, origin), true);
  assert.equal(sameOriginRequest(headers("preview.example"), false, origin), true);
  assert.equal(sameOriginRequest(headers("preview.example"), true, origin), false);
  for (const value of ["http://preview.example", "https://evil.example", "null"])
    assert.equal(sameOriginRequest(headers("preview.example", value), false, origin), false);
  for (const host of ["evil.example", "preview.example.evil.example"])
    assert.equal(sameOriginRequest(headers(host, origin), true, origin), false);
  for (const config of ["", "http://preview.example", `${origin}/path`, "https://user:pass@preview.example", "invalid"])
    assert.equal(sameOriginRequest(headers("preview.example", origin), true, config), false);
  assert.equal(sameOriginRequest(headers("127.0.0.1:3100", "http://127.0.0.1:3100"), true, ""), true);
});

test("production site accepts its www twin and browsers without Fetch Metadata, but never cross-site", () => {
  const site = "https://saavantus.com";
  const check = (headers, requireOrigin = false) =>
    sameOriginRequest(new Headers(headers), requireOrigin, site);
  for (const host of ["saavantus.com", "www.saavantus.com"]) {
    // Modern browser same-origin GET, then Safari < 16.4 (no Sec-Fetch-*, no Origin on GET).
    assert.equal(check({host, "sec-fetch-site": "same-origin"}), true, host);
    assert.equal(check({host}), true, host);
    // POST from an old browser: Origin must match the requested host exactly.
    assert.equal(check({host, origin: `https://${host}`}, true), true, host);
    assert.equal(check({host}, true), false, host);
    for (const fetchSite of ["cross-site", "same-site", "none"])
      assert.equal(check({host, "sec-fetch-site": fetchSite}), false, fetchSite);
  }
  assert.equal(check({host: "www.saavantus.com", origin: site}, true), false);
  for (const host of ["evil.example", "saavantus.com.evil.example", "www.www.saavantus.com", "wwwsaavantus.com"])
    assert.equal(check({host}), false, host);
});
