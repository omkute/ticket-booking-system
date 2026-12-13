import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  createdAt?: string;
}

type FormState = { eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number };

const emptyForm: FormState = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", price: 100, seatsAvailable: 10 };

function toDatetimeLocal(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const inputCls = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200";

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
      const { data: newEvent } = await api.post("/api/events", { ...form, dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : form.dateTime });
      setMsg("Created");
      setForm(emptyForm);
      setEvents((prev) => [newEvent, ...prev]);
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed");
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this event?")) return;
    try {
      await api.delete(`/api/events/${id}`);
      setMsg("Deleted");
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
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
      const { data } = await api.post(`/api/events/${id}/add-seats`, { seats: n });
      setMsg(`Added ${n} seats`);
      setEvents((prev) => prev.map((ev) => (ev.id === id ? { ...ev, seatsAvailable: data.seatsAvailable ?? ev.seatsAvailable + n } : ev)));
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
      const { data: updated } = await api.put(`/api/events/${editing.id}`, {
        eventCode: editForm.eventCode,
        name: editForm.name,
        venue: editForm.venue,
        category: editForm.category,
        dateTime: new Date(editForm.dateTime).toISOString(),
        price: editForm.price,
        seatsAvailable: editForm.seatsAvailable,
      });
      setMsg("Updated");
      setEvents((prev) => prev.map((ev) => (ev.id === editing.id ? updated : ev)));
      setEditing(null);
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Update failed");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute -left-16 top-6 h-64 w-64 rounded-full bg-pink-500 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-indigo-500 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 py-12">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold tracking-tight sm:text-4xl">
            Admin Dashboard
          </motion.h1>
          <p className="mt-2 text-indigo-100">Create, edit, and curate your event catalog.</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="-mt-8 mb-6 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-100">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Admin — Manage Events</h2>
          {msg && <p className="mb-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-700" role="status">{msg}</p>}
          {error && <p className="mb-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">{error}</p>}

          <form onSubmit={create} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input aria-label="Event Code" placeholder="Event Code" value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} className={inputCls} required />
            <input aria-label="Name" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} required />
            <input aria-label="Venue" placeholder="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className={inputCls} required />
            <select aria-label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
              <option value="concert">concert</option><option value="conference">conference</option><option value="sports">sports</option><option value="theatre">theatre</option>
            </select>
            <input aria-label="Date Time" type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className={inputCls} required />
            <input aria-label="Price" type="number" min={0} placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} className={inputCls} />
            <input aria-label="Seats" type="number" min={0} placeholder="Seats" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: parseInt(e.target.value) || 0 })} className={inputCls} />
            <button type="submit" className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700 sm:col-span-2">
              Add Event
            </button>
          </form>
        </motion.div>

        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-3xl bg-slate-200" />
            ))}
          </div>
        )}

        {!loading && events.length === 0 && !error && <p className="text-gray-500">No events yet. Add one above.</p>}

        {!loading && events.length > 0 && (
          <motion.div className="space-y-3" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
            {events.map((ev) => (
              <motion.div
                key={ev.id}
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                whileHover={{ scale: 1.01 }}
                className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-md ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{ev.eventCode} — {ev.name}</p>
                  <p className="truncate text-sm text-slate-500">{ev.venue} • {ev.category} • {new Date(ev.dateTime).toLocaleString()} • ₹{ev.price} • {ev.seatsAvailable} seats</p>
                </div>
                <span className="flex flex-wrap gap-2 shrink-0">
                  <button onClick={() => openEdit(ev)} className="rounded-full border border-indigo-200 px-3 py-1.5 text-sm text-indigo-600 transition hover:bg-indigo-50">Edit</button>
                  <button onClick={() => addSeats(ev.id)} className="rounded-full border border-indigo-200 px-3 py-1.5 text-sm text-indigo-600 transition hover:bg-indigo-50">Add seats</button>
                  <button onClick={() => del(ev.id)} className="rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50">Delete</button>
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}

        <AnimatePresence>
          {editing && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
                initial={{ scale: 0.92, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.92, opacity: 0, y: 20 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
              >
                <h3 className="mb-4 text-lg font-bold text-slate-900">Edit Event — {editing.eventCode}</h3>
                <form onSubmit={submitEdit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input aria-label="Edit Event Code" value={editForm.eventCode} onChange={(e) => setEditForm({ ...editForm, eventCode: e.target.value })} className={inputCls} required />
                  <input aria-label="Edit Name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className={inputCls} required />
                  <input aria-label="Edit Venue" value={editForm.venue} onChange={(e) => setEditForm({ ...editForm, venue: e.target.value })} className={inputCls} required />
                  <select aria-label="Edit Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className={inputCls}>
                    <option value="concert">concert</option><option value="conference">conference</option><option value="sports">sports</option><option value="theatre">theatre</option>
                  </select>
                  <input aria-label="Edit Date Time" type="datetime-local" value={editForm.dateTime} onChange={(e) => setEditForm({ ...editForm, dateTime: e.target.value })} className={inputCls} required />
                  <input aria-label="Edit Price" type="number" min={0} value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: parseInt(e.target.value) || 0 })} className={inputCls} />
                  <input aria-label="Edit Seats" type="number" min={0} value={editForm.seatsAvailable} onChange={(e) => setEditForm({ ...editForm, seatsAvailable: parseInt(e.target.value) || 0 })} className={inputCls} />
                  <div className="col-span-1 flex justify-end gap-2 sm:col-span-2">
                    <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50">Cancel</button>
                    <button type="submit" className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700">Save</button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-12" />
      </div>
    </div>
  );
}