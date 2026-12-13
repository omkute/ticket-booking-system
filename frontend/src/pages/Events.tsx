import { useEffect, useState } from "react";
import { api } from "../api/client";
import EventCard from "../components/EventCard";
import SearchBar from "../components/SearchBar";

export default function Events() {
  const [events, setEvents] = useState<{ id: string; eventCode: string; name: string; venue: string; category: string; dateTime: string; price: string; seatsAvailable: number }[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});

  async function load() { const { data } = await api.get("/api/events"); setEvents(data); }
  async function search() {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const url = params.toString() ? `/api/events/search?${params}` : "/api/events";
    const { data } = await api.get(url);
    setEvents(data);
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Upcoming Events</h2>
      <SearchBar filters={filters} onChange={(k, v) => setFilters((f) => ({ ...f, [k]: v }))} onSearch={search} />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((e) => <EventCard key={e.id} event={e} onBooked={load} />)}
      </div>
      {events.length === 0 && <p className="text-gray-500 mt-4">No events found.</p>}
    </div>
  );
}
