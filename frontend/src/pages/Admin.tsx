import { useState, useEffect } from "react";
import { api } from "../api/client";

interface AdminEvent {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: string;
  seatsAvailable: number;
}

type FormState = { eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number };

const emptyForm: FormState = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", price: 100, seatsAvailable: 10 };

function toDatetimeLocal(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Admin() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/events");
      setEvents(data);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to load events");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/api/events", { ...form, dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : form.dateTime });
      setMsg("Created");
      setForm(emptyForm);
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed");
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this event?")) return;
    try {
      await api.delete(`/api/events/${id}`);
      setMsg("Deleted");
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Delete failed");
    }
  }

  async function addSeats(id: string) {
    const seats = prompt("Seats to add?");
    if (!seats) return;
    const n = parseInt(seats, 10);
    if (!Number.isInteger(n) || n < 1) { setMsg("Seats must be >=1"); return; }
    try {
      await api.post(`/api/events/${id}/add-seats`, { seats: n });
      setMsg(`Added ${n} seats`);
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Add seats failed");
    }
  }

  function openEdit(ev: AdminEvent) {
    setEditing(ev);
    setEditForm({
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      dateTime: toDatetimeLocal(ev.dateTime),
      price: Number(ev.price),
      seatsAvailable: ev.seatsAvailable,
    });
  }

  async function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await api.put(`/api/events/${editing.id}`, {
        eventCode: editForm.eventCode,
        name: editForm.name,
        venue: editForm.venue,
        category: editForm.category,
        dateTime: new Date(editForm.dateTime).toISOString(),
        price: editForm.price,
        seatsAvailable: editForm.seatsAvailable,
      });
      setMsg("Updated");
      setEditing(null);
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Update failed");
    }
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Admin — Manage Events</h2>
      {msg && <p className="text-sm mb-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded" role="status">{msg}</p>}
      {error && <p className="text-sm mb-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded" role="alert">{error}</p>}

      <form onSubmit={create} className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 border p-4 rounded bg-white shadow-sm">
        <input aria-label="Event Code" placeholder="Event Code" value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} className="border p-2 rounded" required />
        <input aria-label="Name" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2 rounded" required />
        <input aria-label="Venue" placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="border p-2 rounded" required />
        <select aria-label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border p-2 rounded">
          <option value="concert">concert</option><option value="conference">conference</option><option value="sports">sports</option><option value="theatre">theatre</option>
        </select>
        <input aria-label="Date Time" type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className="border p-2 rounded" required />
        <input aria-label="Price" type="number" min={0} placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} className="border p-2 rounded" />
        <input aria-label="Seats" type="number" min={0} placeholder="Seats" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: parseInt(e.target.value) || 0 })} className="border p-2 rounded" />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded col-span-1 sm:col-span-2">Add Event</button>
      </form>

      {loading && <p className="text-gray-500">Loading events…</p>}

      {!loading && events.length === 0 && !error && <p className="text-gray-500">No events yet. Add one above.</p>}

      <div className="space-y-2">
        {events.map((ev) => (
          <div key={ev.id} className="border p-3 rounded flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-white shadow-sm">
            <div className="min-w-0">
              <p className="font-medium truncate">{ev.eventCode} — {ev.name}</p>
              <p className="text-sm text-gray-500 truncate">{ev.venue} • {ev.category} • {new Date(ev.dateTime).toLocaleString()} • ₹{ev.price} • {ev.seatsAvailable} seats</p>
            </div>
            <span className="flex gap-2 flex-wrap shrink-0">
              <button onClick={() => openEdit(ev)} className="text-blue-600 text-sm border border-blue-200 px-2 py-1 rounded hover:bg-blue-50">Edit</button>
              <button onClick={() => addSeats(ev.id)} className="text-blue-600 text-sm border border-blue-200 px-2 py-1 rounded hover:bg-blue-50">Add seats</button>
              <button onClick={() => del(ev.id)} className="text-red-600 text-sm border border-red-200 px-2 py-1 rounded hover:bg-red-50">Delete</button>
            </span>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
          <div className="bg-white rounded shadow-lg w-full max-w-lg p-4">
            <h3 className="text-lg font-bold mb-3">Edit Event — {editing.eventCode}</h3>
            <form onSubmit={submitEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input aria-label="Edit Event Code" value={editForm.eventCode} onChange={(e) => setEditForm({ ...editForm, eventCode: e.target.value })} className="border p-2 rounded" required />
              <input aria-label="Edit Name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="border p-2 rounded" required />
              <input aria-label="Edit Venue" value={editForm.venue} onChange={(e) => setEditForm({ ...editForm, venue: e.target.value })} className="border p-2 rounded" required />
              <select aria-label="Edit Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="border p-2 rounded">
                <option value="concert">concert</option><option value="conference">conference</option><option value="sports">sports</option><option value="theatre">theatre</option>
              </select>
              <input aria-label="Edit Date Time" type="datetime-local" value={editForm.dateTime} onChange={(e) => setEditForm({ ...editForm, dateTime: e.target.value })} className="border p-2 rounded" required />
              <input aria-label="Edit Price" type="number" min={0} value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: parseInt(e.target.value) || 0 })} className="border p-2 rounded" />
              <input aria-label="Edit Seats" type="number" min={0} value={editForm.seatsAvailable} onChange={(e) => setEditForm({ ...editForm, seatsAvailable: parseInt(e.target.value) || 0 })} className="border p-2 rounded" />
              <div className="col-span-1 sm:col-span-2 flex gap-2 justify-end mt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded border">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
