import { useState, useEffect } from "react";
import { api } from "../api/client";

export default function Admin() {
  const [events, setEvents] = useState<{ id: string; eventCode: string; name: string }[]>([]);
  const [form, setForm] = useState({ eventCode: "", name: "", venue: "", category: "concert", dateTime: "", price: 100, seatsAvailable: 10 });
  const [msg, setMsg] = useState("");

  async function load() { const { data } = await api.get("/api/events"); setEvents(data); }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try { await api.post("/api/events", form); setMsg("Created"); load(); } catch (err: unknown) { setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed"); }
  }
  async function del(id: string) { await api.delete(`/api/events/${id}`); load(); }
  async function addSeats(id: string) {
    const seats = prompt("Seats to add?");
    if (!seats) return;
    await api.post(`/api/events/${id}/add-seats`, { seats: parseInt(seats) });
    load();
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Admin — Manage Events</h2>
      {msg && <p className="text-sm mb-2">{msg}</p>}
      <form onSubmit={create} className="grid grid-cols-2 gap-2 mb-6 border p-4 rounded bg-white">
        <input placeholder="Event Code" value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} className="border p-2 rounded" required />
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2 rounded" required />
        <input placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="border p-2 rounded" required />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border p-2 rounded">
          <option value="concert">concert</option><option value="conference">conference</option><option value="sports">sports</option><option value="theatre">theatre</option>
        </select>
        <input type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className="border p-2 rounded" required />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) })} className="border p-2 rounded" />
        <input type="number" placeholder="Seats" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: parseInt(e.target.value) })} className="border p-2 rounded" />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded col-span-2">Add Event</button>
      </form>

      <div className="space-y-2">
        {events.map((ev) => (
          <div key={ev.id} className="border p-2 rounded flex justify-between bg-white">
            <span>{ev.eventCode} — {ev.name}</span>
            <span className="flex gap-2">
              <button onClick={() => addSeats(ev.id)} className="text-blue-600 text-sm">Add seats</button>
              <button onClick={() => del(ev.id)} className="text-red-600 text-sm">Delete</button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
