import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { createApp } from "../../app.js";
import { pool } from "../../db/pool.js";

const app = createApp();

async function registerAndLogin(email: string, name: string, role?: string) {
  await request(app).post("/api/auth/register").send({ email, password: "secret123", name, role });
  const res = await request(app).post("/api/auth/login").send({ email, password: "secret123" });
  return res.body.token as string;
}

function futureISO(hours = 24) {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

async function createEventAsAdmin(adminToken: string, overrides: Record<string, unknown> = {}) {
  const res = await request(app).post("/api/events").set("Authorization", `Bearer ${adminToken}`).send({
    eventCode: `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: "Concert",
    venue: "Arena",
    category: "concert",
    dateTime: futureISO(),
    price: 100,
    seatsAvailable: 10,
    ...overrides
  });
  return res.body;
}

beforeEach(async () => {
  await pool.query("DELETE FROM bookings");
  await pool.query("DELETE FROM events");
  await pool.query("DELETE FROM users");
});

describe("Bookings — book, add-seats, history, cancel, concurrency", () => {
  it("401 — book without token", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const event = await createEventAsAdmin(adminToken);
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 2 });
    expect(res.status).toBe(401);
  });

  it("201 — book tickets decreases seats", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken, { seatsAvailable: 10 });
    const res = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 2 });
    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(2);
    expect(res.body.totalPrice).toBe("200.00");
    const list = await request(app).get("/api/events").set("Authorization", `Bearer ${userToken}`);
    const updated = list.body.find((e: { id: string }) => e.id === event.id);
    expect(updated.seatsAvailable).toBe(8);
  });

  it("400 — tickets exceeds seatsAvailable", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken, { seatsAvailable: 2 });
    const res = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 5 });
    expect(res.status).toBe(400);
  });

  it("400 — tickets not integer or <1", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken);
    const r1 = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 0 });
    expect(r1.status).toBe(400);
    const r2 = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 1.5 });
    expect(r2.status).toBe(400);
  });

  it("400 — cannot book past event", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const pastDate = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    await pool.query(
      "INSERT INTO events (event_code, name, venue, category, date_time, price, seats_available) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      ["PAST001", "Past", "Arena", "concert", pastDate, 100, 10]
    );
    const { rows } = await pool.query("SELECT id FROM events WHERE event_code='PAST001'");
    const pastId = rows[0].id;
    const res = await request(app).post(`/api/events/${pastId}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 1 });
    expect(res.status).toBe(400);
  });

  it("no oversell — concurrent bookings", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken, { seatsAvailable: 5 });
    // 10 parallel requests for 1 ticket each, only 5 should succeed
    const promises = Array.from({ length: 10 }, () =>
      request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 1 })
    );
    const results = await Promise.all(promises);
    const succeeded = results.filter((r) => r.status === 201).length;
    const failed = results.filter((r) => r.status === 400).length;
    expect(succeeded).toBe(5);
    expect(failed).toBe(5);
    const list = await request(app).get("/api/events").set("Authorization", `Bearer ${userToken}`);
    const updated = list.body.find((e: { id: string }) => e.id === event.id);
    expect(updated.seatsAvailable).toBe(0);
  });

  it("admin can add seats", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const event = await createEventAsAdmin(adminToken, { seatsAvailable: 5 });
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set("Authorization", `Bearer ${adminToken}`).send({ seats: 10 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(15);
  });

  it("403 — non-admin cannot add seats", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken);
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set("Authorization", `Bearer ${userToken}`).send({ seats: 5 });
    expect(res.status).toBe(403);
  });

  it("GET /api/bookings/me — only own bookings", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const user1Token = await registerAndLogin("user1@example.com", "User1");
    const user2Token = await registerAndLogin("user2@example.com", "User2");
    const event = await createEventAsAdmin(adminToken);
    await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${user1Token}`).send({ tickets: 1 });
    const r1 = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${user1Token}`);
    const r2 = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${user2Token}`);
    expect(r1.body.length).toBe(1);
    expect(r2.body.length).toBe(0);
  });

  it("cancel — restores seats and prevents double cancel", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    const event = await createEventAsAdmin(adminToken, { seatsAvailable: 10 });
    const booking = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 3 });
    const bookingId = booking.body.id;
    const cancel = await request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization", `Bearer ${userToken}`);
    expect(cancel.status).toBe(200);
    expect(cancel.body.status).toBe("cancelled");
    const list = await request(app).get("/api/events").set("Authorization", `Bearer ${userToken}`);
    const updated = list.body.find((e: { id: string }) => e.id === event.id);
    expect(updated.seatsAvailable).toBe(10); // restored
    const double = await request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization", `Bearer ${userToken}`);
    expect(double.status).toBe(400);
  });

  it("cancel — only owner can cancel", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const user1Token = await registerAndLogin("user1@example.com", "User1");
    const user2Token = await registerAndLogin("user2@example.com", "User2");
    const event = await createEventAsAdmin(adminToken);
    const booking = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${user1Token}`).send({ tickets: 1 });
    const res = await request(app).post(`/api/bookings/${booking.body.id}/cancel`).set("Authorization", `Bearer ${user2Token}`);
    expect(res.status).toBe(403);
  });

  it("cancel — cannot cancel after event started", async () => {
    const adminToken = await registerAndLogin("admin@example.com", "Admin", "admin");
    const userToken = await registerAndLogin("user@example.com", "User");
    // create event starting soon, then manipulate date to past
    const event = await createEventAsAdmin(adminToken, { dateTime: futureISO(1) });
    const booking = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${userToken}`).send({ tickets: 1 });
    // move event to past
    await pool.query("UPDATE events SET date_time=$1 WHERE id=$2", [new Date(Date.now() - 3600 * 1000).toISOString(), event.id]);
    const res = await request(app).post(`/api/bookings/${booking.body.id}/cancel`).set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(400);
  });
});
