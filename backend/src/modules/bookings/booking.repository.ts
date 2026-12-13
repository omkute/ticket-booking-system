import { pool } from "../../db/pool.js";

export interface BookingRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  total_price: string;
  status: string;
  booked_at: string;
}

function mapRow(r: BookingRow & { event_code?: string; event_name?: string; event_date?: string }) {
  return {
    id: r.id,
    userId: r.user_id,
    eventId: r.event_id,
    tickets: r.tickets,
    totalPrice: r.total_price,
    status: r.status,
    bookedAt: r.booked_at
  };
}

export async function findById(id: string) {
  const { rows } = await pool.query<BookingRow>("SELECT * FROM bookings WHERE id=$1", [id]);
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function findByUser(userId: string) {
  const { rows } = await pool.query<BookingRow>("SELECT * FROM bookings WHERE user_id=$1 ORDER BY booked_at DESC", [userId]);
  return rows.map(mapRow);
}

export async function createBooking(data: { userId: string; eventId: string; tickets: number; totalPrice: number }) {
  const { rows } = await pool.query<BookingRow>(
    "INSERT INTO bookings (user_id, event_id, tickets, total_price) VALUES ($1,$2,$3,$4) RETURNING *",
    [data.userId, data.eventId, data.tickets, data.totalPrice]
  );
  return mapRow(rows[0]);
}
