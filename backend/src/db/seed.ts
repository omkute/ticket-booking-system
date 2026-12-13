import { pool } from "./pool.js";
import bcrypt from "bcryptjs";

async function seed() {
  await pool.query("DELETE FROM bookings");
  await pool.query("DELETE FROM events");
  await pool.query("DELETE FROM users");

  const adminHash = await bcrypt.hash("admin123", 10);
  const userHash = await bcrypt.hash("user123", 10);

  const admin = await pool.query(
    "INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,$4) RETURNING id",
    ["admin@example.com", adminHash, "Admin", "admin"]
  );
  const user = await pool.query(
    "INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,$4) RETURNING id",
    ["user@example.com", userHash, "User", "user"]
  );

  console.log("Seeded users:", admin.rows[0].id, user.rows[0].id, "passwords: admin123 / user123");

  const now = Date.now();
  const events = [
    ["EVT-CONCERT-001", "Rock Night", "Arena Hall", "concert", new Date(now + 2 * 86400000).toISOString(), 500, 100],
    ["EVT-CONF-002", "Tech Summit 2025", "Convention Center", "conference", new Date(now + 5 * 86400000).toISOString(), 1200, 50],
    ["EVT-SPORTS-003", "Champions League Final", "National Stadium", "sports", new Date(now + 7 * 86400000).toISOString(), 800, 200],
    ["EVT-THEATRE-004", "Hamlet", "Royal Theatre", "theatre", new Date(now + 3 * 86400000).toISOString(), 300, 30],
    ["EVT-CONCERT-005", "Jazz Evening", "Blue Note", "concert", new Date(now + 10 * 86400000).toISOString(), 450, 0],
  ];

  for (const e of events) {
    await pool.query(
      "INSERT INTO events (event_code, name, venue, category, date_time, price, seats_available) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      e
    );
  }
  console.log("Seeded 5 events (one sold out)");
  const { rows } = await pool.query("SELECT event_code, name, seats_available FROM events ORDER BY date_time");
  console.table(rows);
  await pool.end();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
