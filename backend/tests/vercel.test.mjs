// Run after compiling both projects with the Vercel build command.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import request from "supertest";

test("the Vercel entry serves API paths without starting the local server", async () => {
  const { default: app } = await import("../../api/index.mjs");
  await request(app).get("/api/health").expect(200, { status: "ok" });
  await request(app).get("/api/bookings/me").expect(401);
});

test("the production client does not target the developer's machine", async () => {
  const assets = new URL("../../frontend/dist/assets/", import.meta.url);
  const scripts = (await readdir(assets)).filter(name => name.endsWith(".js"));
  assert.ok(scripts.length > 0);
  for (const name of scripts) {
    const code = await readFile(new URL(name, assets), "utf8");
    assert.ok(!code.includes("http://localhost:4000"), name + " uses localhost");
  }
});
