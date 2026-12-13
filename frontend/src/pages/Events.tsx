import { useEffect, useState } from "react";
import { api } from "../api/client";
import EventCard from "../components/EventCard";
import SearchBar from "../components/SearchBar";

type Event = { id: string; eventCode: string; name: string; venue: string; category: string; dateTime: string; price: string; seatsAvailable: number };

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  async function search() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const url = params.toString() ? `/api/events/search?${params}` : "/api/events";
      const { data } = await api.get(url);
      setEvents(data);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Upcoming Events</h2>
      <SearchBar filters={filters} onChange={(k, v) => setFilters((f) => ({ ...f, [k]: v }))} onSearch={search} />
      {error && <p className="text-red-600 text-sm mb-3 bg-red-50 border border-red-200 px-3 py-2 rounded" role="alert">{error}</p>}
      {loading && <p className="text-gray-500">Loading events…</p>}
      {!loading && events.length === 0 && !error && <p className="text-gray-500 mt-4">No events found.</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((e) => <EventCard key={e.id} event={e} onBooked={load} />)}
      </div>
    </div>
  );
}
