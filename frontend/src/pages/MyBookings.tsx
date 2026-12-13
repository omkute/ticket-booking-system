import { schedule } from "../ui";
import { Ticket } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";

interface Booking {
  id: string;
  eventId: string;
  tickets: number;
  totalPrice: string;
  status: string;
  bookedAt: string;
  eventDateTime?: string;
  eventName?: string;
  eventCode?: string;
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState<string | null>(null);

  const [selected, setSelected] = useState<Booking | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);

  function dismiss() {
    dialog.current?.close();
    setSelected(null);
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/bookings/me");
      setBookings(data);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    if (cancelling) return;
    setCancelling(id);
    try {
      await api.post(`/api/bookings/${id}/cancel`);
      dismiss();
      await load();
    } catch (err: unknown) {
      dismiss();
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Cancel failed");
    } finally {
      setCancelling(null);
    }
  }

  function canCancel(b: Booking) {
    if (b.status !== "confirmed") return false;
    if (!b.eventDateTime) return false;
    return new Date(b.eventDateTime) > new Date();
  }

  return <>
    <section className="hero"><p className="kicker">Tickets</p><h1>My Bookings</h1></section>
    {selected && <dialog ref={dialog} className="max-w-sm" aria-labelledby="cancel-title"
      aria-describedby="cancel-details" onCancel={e => cancelling ? e.preventDefault() : dismiss()}>
      <h2 id="cancel-title">Cancel this booking?</h2>
      <p id="cancel-details" className="muted my-5 break-words">
        You’ll release {selected.tickets} {selected.tickets === 1 ? "seat" : "seats"} for{" "}
        <strong>{selected.eventName || selected.eventCode || "this event"}</strong>.
        {" "}This can’t be undone.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button disabled={!!cancelling} onClick={dismiss}>Keep booking</button>
        <button className="danger" disabled={!!cancelling} onClick={() => cancel(selected.id)}>
          {cancelling ? "Cancelling…" : "Cancel booking"}
        </button>
      </div>
    </dialog>}
    <div className="mt-6">
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading bookings…</p>}
      {!loading && !bookings.length && !error && <p className="empty">No bookings yet.</p>}
      {!loading && bookings.map(b => <article key={b.id} className="row enter">
        <Ticket className="text-teal-700" />
        <div className="details flex-1">
          <p className="kicker">Booking {b.id.slice(0, 8)} · {b.status}</p>
          <h3>{b.eventName || b.eventCode || "Event"}{b.eventCode && b.eventName ? " · " + b.eventCode : ""}</h3>
          {b.eventDateTime && <p>{schedule(b.eventDateTime)}</p>}
          <p><strong>{b.tickets} {b.tickets === 1 ? "ticket" : "tickets"} · ₹{b.totalPrice}</strong></p>
          <p>Booked {schedule(b.bookedAt)}</p>
        </div>
        {b.status === "confirmed" ?
          <button className="danger" disabled={!canCancel(b) || !!cancelling} onClick={() => setSelected(b)}>
            {cancelling === b.id ? "Cancelling…" : "Cancel"}
          </button> : <span className="muted">Booking cancelled</span>}
      </article>)}
    </div>
  </>;
}
