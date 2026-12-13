import { pool } from "../../db/pool.js";
import * as eventRepo from "../events/event.repository.js";
import * as bookingRepo from "./booking.repository.js";

export async function bookTickets(userId: string, eventId: string, tickets: number) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    const err: Error & { status?: number } = new Error("Tickets must be integer >=1");
    err.status = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const evRes = await client.query("SELECT * FROM events WHERE id=$1 FOR UPDATE", [eventId]);
    if (evRes.rows.length === 0) {
      await client.query("ROLLBACK");
      const err: Error & { status?: number } = new Error("Event not found");
      err.status = 404;
      throw err;
    }
    const event = evRes.rows[0];
    if (new Date(event.date_time) <= new Date()) {
      await client.query("ROLLBACK");
      const err: Error & { status?: number } = new Error("Event has already started");
      err.status = 400;
      throw err;
    }
    if (event.seats_available < tickets) {
      await client.query("ROLLBACK");
      const err: Error & { status?: number } = new Error("Not enough seats available");
      err.status = 400;
      throw err;
    }
    await client.query("UPDATE events SET seats_available = seats_available - $1, updated_at=now() WHERE id=$2", [tickets, eventId]);
    const totalPrice = Number(event.price) * tickets;
    const bookingRes = await client.query(
      "INSERT INTO bookings (user_id, event_id, tickets, total_price) VALUES ($1,$2,$3,$4) RETURNING *",
      [userId, eventId, tickets, totalPrice]
    );
    await client.query("COMMIT");
    const b = bookingRes.rows[0];
    return {
      id: b.id,
      userId: b.user_id,
      eventId: b.event_id,
      tickets: b.tickets,
      totalPrice: b.total_price,
      status: b.status,
      bookedAt: b.booked_at
    };
  } catch (e) {
    try {
      await client.query("ROLLBACK");
    } catch (_e) {
      // ignore rollback error
    }
    throw e;
  } finally {
    client.release();
  }
}

export async function addSeats(eventId: string, seats: number) {
  if (!Number.isInteger(seats) || seats < 1) {
    const err: Error & { status?: number } = new Error("Seats must be integer >=1");
    err.status = 400;
    throw err;
  }
  const event = await eventRepo.findById(eventId);
  if (!event) {
    const err: Error & { status?: number } = new Error("Event not found");
    err.status = 404;
    throw err;
  }
  const { rows } = await pool.query("UPDATE events SET seats_available = seats_available + $1, updated_at=now() WHERE id=$2 RETURNING *", [seats, eventId]);
  const r = rows[0];
  return {
    id: r.id,
    eventCode: r.event_code,
    name: r.name,
    venue: r.venue,
    category: r.category,
    dateTime: r.date_time,
    price: r.price,
    seatsAvailable: r.seats_available
  };
}

export async function getUserBookings(userId: string) {
  return bookingRepo.findByUser(userId);
}

export async function cancelBooking(userId: string, bookingId: string) {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) {
    const err: Error & { status?: number } = new Error("Booking not found");
    err.status = 404;
    throw err;
  }
  if (booking.userId !== userId) {
    const err: Error & { status?: number } = new Error("Forbidden — not your booking");
    err.status = 403;
    throw err;
  }
  if (booking.status === "cancelled") {
    const err: Error & { status?: number } = new Error("Booking already cancelled");
    err.status = 400;
    throw err;
  }
  // check event not started
  const event = await eventRepo.findById(booking.eventId);
  if (!event) {
    const err: Error & { status?: number } = new Error("Event not found");
    err.status = 404;
    throw err;
  }
  if (new Date(event.dateTime) <= new Date()) {
    const err: Error & { status?: number } = new Error("Event has already started");
    err.status = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT * FROM events WHERE id=$1 FOR UPDATE", [booking.eventId]);
    await client.query("UPDATE bookings SET status='cancelled' WHERE id=$1", [bookingId]);
    await client.query("UPDATE events SET seats_available = seats_available + $1, updated_at=now() WHERE id=$2", [booking.tickets, booking.eventId]);
    await client.query("COMMIT");
    return { id: booking.id, status: "cancelled" as const, tickets: booking.tickets, eventId: booking.eventId };
  } catch (e) {
    try {
      await client.query("ROLLBACK");
    } catch (_e) {
      // ignore rollback error
    }
    throw e;
  } finally {
    client.release();
  }
}
