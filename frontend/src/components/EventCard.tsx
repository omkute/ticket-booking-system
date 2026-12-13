import { useState } from "react";
import { api } from "../api/client";

interface Event { id: string; eventCode: string; name: string; venue: string; category: string; dateTime: string; price: string; seatsAvailable: number; }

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
    <div className="border rounded p-4 bg-white shadow-sm flex flex-col">
      <h3 className="font-bold text-lg truncate">{event.name} <span className="text-sm text-gray-500 font-normal">({event.eventCode})</span></h3>
      <p className="text-sm text-gray-600">{event.venue} • {event.category} • {new Date(event.dateTime).toLocaleString()}</p>
      <p className="mt-1 font-medium">₹{event.price} <span className="font-normal text-gray-600">• Seats: {event.seatsAvailable}</span></p>
      <div className="mt-3 flex items-center gap-2">
        <input aria-label="Tickets" type="number" min={1} max={Math.max(1, event.seatsAvailable)} value={tickets} onChange={(e) => setTickets(Math.max(1, parseInt(e.target.value) || 1))} className="border p-1 rounded w-20" disabled={disabled} />
        <button onClick={book} disabled={disabled || booking} className={`px-3 py-1 rounded text-white text-sm ${disabled || booking ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}>{booking ? "Booking…" : "Book"}</button>
      </div>
      {soldOut && <p className="text-red-600 text-sm mt-1">Sold out</p>}
      {isPast && <p className="text-red-600 text-sm mt-1">Event started</p>}
      {msg && <p className="text-sm mt-1" role="status">{msg}</p>}
    </div>
  );
}
