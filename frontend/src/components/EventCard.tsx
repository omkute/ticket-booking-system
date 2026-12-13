import { useState } from "react";
import { api } from "../api/client";

interface Event { id: string; eventCode: string; name: string; venue: string; category: string; dateTime: string; price: string; seatsAvailable: number; }

export default function EventCard({ event, onBooked }: { event: Event; onBooked: () => void }) {
  const [tickets, setTickets] = useState(1);
  const [msg, setMsg] = useState("");
  const isPast = new Date(event.dateTime) <= new Date();
  const soldOut = event.seatsAvailable === 0;

  async function book() {
    try {
      await api.post(`/api/events/${event.id}/book`, { tickets });
      setMsg("Booked!");
      onBooked();
    } catch (e: unknown) {
      const err = (e as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed";
      setMsg(err);
    }
  }

  return (
    <div className="border rounded p-4 bg-white shadow">
      <h3 className="font-bold text-lg">{event.name} <span className="text-sm text-gray-500">({event.eventCode})</span></h3>
      <p className="text-sm text-gray-600">{event.venue} • {event.category} • {new Date(event.dateTime).toLocaleString()}</p>
      <p className="mt-1">₹{event.price} • Seats: {event.seatsAvailable}</p>
      <div className="mt-3 flex items-center gap-2">
        <input type="number" min={1} max={event.seatsAvailable} value={tickets} onChange={(e) => setTickets(parseInt(e.target.value) || 1)} className="border p-1 rounded w-20" disabled={soldOut || isPast} />
        <button onClick={book} disabled={soldOut || isPast} className={`px-3 py-1 rounded text-white ${soldOut || isPast ? "bg-gray-400" : "bg-green-600"}`}>Book</button>
      </div>
      {soldOut && <p className="text-red-600 text-sm mt-1">Sold out</p>}
      {isPast && <p className="text-red-600 text-sm mt-1">Event started</p>}
      {msg && <p className="text-sm mt-1">{msg}</p>}
    </div>
  );
}
