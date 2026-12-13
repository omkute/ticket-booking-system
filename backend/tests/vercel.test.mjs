// Run after building backend (and frontend with VITE_API_URL set for production checks).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import request from "supertest";

test("the Vercel Express entry serves API paths with CORS without starting the local server", async () => {
  const { default: app } = await import("../dist/app.js");
  const res = await request(app)
    .get("/api/health")
    .set("Origin", "https://ticket-booking-system-frontend.vercel.app")
    .expect(200, { status: "ok" });
  assert.equal(res.headers["access-control-allow-origin"], "*");
  await request(app).get("/api/bookings/me").expect(401);
});

test("the production client uses VITE_API_URL when configured", async () => {
  const assets = new URL("../../frontend/dist/assets/", import.meta.url);
  const scripts = (await readdir(assets)).filter(name => name.endsWith(".js"));
  assert.ok(scripts.length > 0);
  const targetUrl = process.env.VITE_API_URL;
  if (!targetUrl) return;
  let foundTarget = false;
  for (const name of scripts) {
    const code = await readFile(new URL(name, assets), "utf8");
    if (code.includes(targetUrl)) foundTarget = true;
    if (!targetUrl.includes("localhost:4000")) {
      assert.ok(!code.includes("http://localhost:4000"), name + " uses localhost");
    }
  }
  assert.ok(foundTarget, "frontend bundle does not include VITE_API_URL");
});
