import { pool } from "../../db/pool.js";

export interface EventRow {
  id: string;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  price: string;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

function mapRow(r: EventRow) {
  return {
    id: r.id,
    eventCode: r.event_code,
    name: r.name,
    venue: r.venue,
    category: r.category,
    dateTime: r.date_time,
    price: r.price,
    seatsAvailable: r.seats_available,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

export async function findByCode(code: string) {
  const { rows } = await pool.query<EventRow>("SELECT * FROM events WHERE event_code=$1", [code]);
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function findById(id: string) {
  const { rows } = await pool.query<EventRow>("SELECT * FROM events WHERE id=$1", [id]);
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function create(data: { eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number }) {
  const { rows } = await pool.query<EventRow>(
    "INSERT INTO events (event_code, name, venue, category, date_time, price, seats_available) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
    [data.eventCode, data.name, data.venue, data.category, data.dateTime, data.price, data.seatsAvailable]
  );
  return mapRow(rows[0]);
}

export async function update(id: string, data: Partial<{ eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number }>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;
  const map: Record<string, string> = {
    eventCode: "event_code",
    name: "name",
    venue: "venue",
    category: "category",
    dateTime: "date_time",
    price: "price",
    seatsAvailable: "seats_available"
  };
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields.push(`${map[k]}=$${idx++}`);
      values.push(v);
    }
  }
  if (fields.length === 0) {
    const existing = await findById(id);
    return existing;
  }
  fields.push(`updated_at=now()`);
  values.push(id);
  const { rows } = await pool.query<EventRow>(`UPDATE events SET ${fields.join(", ")} WHERE id=$${idx} RETURNING *`, values);
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function remove(id: string) {
  await pool.query("DELETE FROM events WHERE id=$1", [id]);
}

export async function listUpcoming() {
  const { rows } = await pool.query<EventRow>("SELECT * FROM events WHERE date_time > now() ORDER BY date_time ASC");
  return rows.map(mapRow);
}

export async function search(filters: { name?: string; venue?: string; category?: string; startDate?: string; endDate?: string; minPrice?: string; maxPrice?: string }) {
  const conds: string[] = ["date_time > now()"];
  const values: unknown[] = [];
  let idx = 1;
  if (filters.name) {
    conds.push(`name ILIKE $${idx++}`);
    values.push(`%${filters.name}%`);
  }
  if (filters.venue) {
    conds.push(`venue ILIKE $${idx++}`);
    values.push(`%${filters.venue}%`);
  }
  if (filters.category) {
    conds.push(`category=$${idx++}`);
    values.push(filters.category);
  }
  if (filters.startDate) {
    conds.push(`date_time >= $${idx++}`);
    values.push(filters.startDate);
  }
  if (filters.endDate) {
    conds.push(`date_time <= $${idx++}`);
    values.push(filters.endDate);
  }
  if (filters.minPrice) {
    conds.push(`price >= $${idx++}`);
    values.push(filters.minPrice);
  }
  if (filters.maxPrice) {
    conds.push(`price <= $${idx++}`);
    values.push(filters.maxPrice);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const { rows } = await pool.query<EventRow>(`SELECT * FROM events ${where} ORDER BY date_time ASC`, values);
  return rows.map(mapRow);
}
