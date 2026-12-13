import { useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api/client";

interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: string;
  seatsAvailable: number;
  createdAt?: string;
}

export default function EventCard({ event, onBooked }: { event: Event; onBooked: () => void }) {
  const [tickets, setTickets] = useState(1);
  const [msg, setMsg] = useState("");
  const [booking, setBooking] = useState(false);
  const isPast = new Date(event.dateTime) <= new Date();
  const soldOut = event.seatsAvailable === 0;
  const disabled = soldOut || isPast;

  async function book() {
    setBooking(true);
    setMsg("");
    try {
      await api.post(`/api/events/${event.id}/book`, { tickets });
      setMsg("Booked!");
      onBooked();
    } catch (e: unknown) {
      const err = (e as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed";
      setMsg(err);
    } finally {
      setBooking(false);
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-100 transition-shadow hover:shadow-2xl"
    >
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
        <span className="absolute left-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
          {event.category}
        </span>
        {soldOut && (
          <span className="absolute right-4 top-4 rounded-full bg-red-500/90 px-3 py-1 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
        <div className="absolute bottom-3 left-4 text-white">
          <p className="text-xs opacity-80">{new Date(event.dateTime).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="truncate text-xl font-bold text-slate-900">
          {event.name} <span className="text-sm font-normal text-slate-400">({event.eventCode})</span>
        </h3>
        <p className="text-sm text-slate-500">
          {event.venue} • {new Date(event.dateTime).toLocaleString()}
        </p>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-2xl font-bold text-indigo-600">₹{event.price}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">Seats: {event.seatsAvailable}</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <input
            aria-label="Tickets"
            type="number"
            min={1}
            max={Math.max(1, event.seatsAvailable)}
            value={tickets}
            onChange={(e) => setTickets(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-20 rounded-2xl border border-slate-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-50"
            disabled={disabled}
          />
          <button
            onClick={book}
            disabled={disabled || booking}
            className={`rounded-full px-5 py-2 text-sm font-medium text-white transition ${
              disabled || booking ? "cursor-not-allowed bg-slate-300" : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md"
            }`}
          >
            {booking ? "Booking…" : "Book"}
          </button>
        </div>

        {soldOut && <p className="mt-1 text-sm text-red-600">Sold out</p>}
        {isPast && <p className="mt-1 text-sm text-red-600">Event started</p>}
        {msg && <p className="mt-1 text-sm text-slate-600" role="status">{msg}</p>}
      </div>
    </motion.article>
  );
}