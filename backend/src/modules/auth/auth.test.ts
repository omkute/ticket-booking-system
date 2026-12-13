import request from "supertest";
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { createApp } from "../../app.js";
import { pool } from "../../db/pool.js";

const app = createApp();

beforeAll(async () => {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";
    DO $$ BEGIN CREATE TYPE user_role AS ENUM ('user','admin'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE booking_status AS ENUM ('confirmed','cancelled'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role user_role NOT NULL DEFAULT 'user',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
});

beforeEach(async () => {
  await pool.query("DELETE FROM bookings");
  await pool.query("DELETE FROM events");
  await pool.query("DELETE FROM users");
});

describe("POST /api/auth/register", () => {
  it("201 — valid registration returns token and user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "alice@example.com",
      password: "secret123",
      name: "Alice"
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("alice@example.com");
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it("409 — duplicate email", async () => {
    await request(app).post("/api/auth/register").send({ email: "dup@example.com", password: "secret123", name: "Dup" });
    const res = await request(app).post("/api/auth/register").send({ email: "dup@example.com", password: "secret123", name: "Dup2" });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already/i);
  });

  it("400 — invalid email", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "not-an-email", password: "secret123", name: "Bad" });
    expect(res.status).toBe(400);
  });

  it("400 — short password", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "short@example.com", password: "123", name: "Short" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send({ email: "bob@example.com", password: "secret123", name: "Bob" });
  });

  it("200 — valid login returns token", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "bob@example.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("401 — wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "bob@example.com", password: "wrongpass" });
    expect(res.status).toBe(401);
  });

  it("401 — unknown email", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "unknown@example.com", password: "secret123" });
    expect(res.status).toBe(401);
  });
});
