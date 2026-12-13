import { useEffect, useState } from "react";
import { api } from "../api/client";
import EventCard from "../components/EventCard";
import SearchBar, { type Filters } from "../components/SearchBar";
import { type EventItem, message } from "../ui";

function endpoint(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    if (key === "startDate" || key === "endDate") {
      const time = key === "startDate" ? "00:00" : "23:59:59.999";
      params.set(key, new Date(value + "T" + time).toISOString());
    } else params.set(key, value);
  }
  return params.size ? "/api/events/search?" + params : "/api/events";
}

export default function Events() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    api.get<EventItem[]>(endpoint(filters)).then(({ data }) => {
      if (current) setEvents([...data].sort((a,b) => Date.parse(a.dateTime) - Date.parse(b.dateTime)));
    }).catch(err => {
      if (current) setError(message(err, "Failed to load events"));
    }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [filters]);

  return <>
    <section className="hero">
      <p className="kicker">Discover</p>
      <h1>Find your next event</h1>
      <SearchBar onSearch={query => { setReceipt(""); setFilters({ ...query }); }} />
    </section>
    <div className="section-title"><h2>Upcoming events</h2>
      {!loading && !error && <span>{events.length} {events.length === 1 ? "event" : "events"}</span>}
    </div>
    {receipt && <p role="status">{receipt}</p>}
    {error ? <p role="alert">{error}</p> : loading ? <p className="empty animate-pulse">Loading events…</p> :
      !events.length ? <p className="empty">No events found.</p> :
      <div className="grid gap-5 lg:grid-cols-2">
        {events.map(event => <EventCard key={event.id} event={event} onBooked={() => {
          setReceipt("Booked tickets for " + event.name + ". See My Bookings for details.");
          setFilters(previous => ({ ...previous }));
        }}/>)}
      </div>}
  </>;
}
