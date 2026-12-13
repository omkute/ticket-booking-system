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

beforeEach(async () => {
  await pool.query("DELETE FROM bookings");
  await pool.query("DELETE FROM events");
  await pool.query("DELETE FROM users");
});

describe("Events — admin CRUD", () => {
  it("401 — no token on create", async () => {
    const res = await request(app).post("/api/events").send({
      eventCode: "EVT001",
      name: "Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureISO(),
      price: 100,
      seatsAvailable: 50
    });
    expect(res.status).toBe(401);
  });

  it("403 — non-admin cannot create", async () => {
    const token = await registerAndLogin("user@example.com", "User");
    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001",
      name: "Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureISO(),
      price: 100,
      seatsAvailable: 50
    });
    expect(res.status).toBe(403);
  });

  it("201 — admin can create event", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001",
      name: "Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureISO(),
      price: 100,
      seatsAvailable: 50
    });
    expect(res.status).toBe(201);
    expect(res.body.eventCode).toBe("EVT001");
  });

  it("409 — duplicate eventCode on create", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001",
      name: "Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureISO(),
      price: 100,
      seatsAvailable: 50
    });
    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001",
      name: "Another",
      venue: "Hall",
      category: "concert",
      dateTime: futureISO(48),
      price: 150,
      seatsAvailable: 30
    });
    expect(res.status).toBe(409);
  });

  it("200 — admin can update event", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    const created = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001",
      name: "Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureISO(),
      price: 100,
      seatsAvailable: 50
    });
    const id = created.body.id;
    const res = await request(app).put(`/api/events/${id}`).set("Authorization", `Bearer ${token}`).send({ name: "Updated Concert", price: 120 });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated Concert");
    expect(res.body.price).toBe("120.00");
  });

  it("409 — duplicate eventCode on update", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    const e1 = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001", name: "A", venue: "V", category: "concert", dateTime: futureISO(), price: 100, seatsAvailable: 10
    });
    const e2 = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT002", name: "B", venue: "V", category: "concert", dateTime: futureISO(), price: 100, seatsAvailable: 10
    });
    const res = await request(app).put(`/api/events/${e2.body.id}`).set("Authorization", `Bearer ${token}`).send({ eventCode: "EVT001" });
    expect(res.status).toBe(409);
  });

  it("204 — admin can delete event", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    const created = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001", name: "Concert", venue: "Arena", category: "concert", dateTime: futureISO(), price: 100, seatsAvailable: 50
    });
    const res = await request(app).delete(`/api/events/${created.body.id}`).set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
    const list = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);
    expect(list.body.find((e: { id: string }) => e.id === created.body.id)).toBeUndefined();
  });

  it("GET /api/events — only upcoming events", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    // future event
    await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001", name: "Future", venue: "Arena", category: "concert", dateTime: futureISO(), price: 100, seatsAvailable: 10
    });
    // past event directly via DB (bypass validation if any)
    await pool.query(
      "INSERT INTO events (event_code, name, venue, category, date_time, price, seats_available) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      ["PAST001", "Past", "Arena", "concert", new Date(Date.now() - 24 * 3600 * 1000).toISOString(), 100, 10]
    );
    const res = await request(app).get("/api/events").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.some((e: { eventCode: string }) => e.eventCode === "PAST001")).toBe(false);
    expect(res.body.some((e: { eventCode: string }) => e.eventCode === "EVT001")).toBe(true);
  });

  it("GET /api/events/search — filter by category and price", async () => {
    const token = await registerAndLogin("admin@example.com", "Admin", "admin");
    await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT001", name: "Rock", venue: "Arena", category: "concert", dateTime: futureISO(), price: 100, seatsAvailable: 10
    });
    await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send({
      eventCode: "EVT002", name: "TechConf", venue: "Hall", category: "conference", dateTime: futureISO(), price: 500, seatsAvailable: 10
    });
    const res = await request(app).get("/api/events/search?category=concert&minPrice=50&maxPrice=150").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe("EVT001");
  });
});
