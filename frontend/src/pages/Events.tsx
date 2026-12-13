import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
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
  const [bookedEvent, setBookedEvent] = useState<EventItem | null>(null);
  const confirmation = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (bookedEvent) confirmation.current?.showModal();
  }, [bookedEvent]);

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
      <SearchBar onSearch={query => setFilters({ ...query })} />
    </section>
    <div className="section-title"><h2>Upcoming events</h2>
      {!loading && !error && <span>{events.length} {events.length === 1 ? "event" : "events"}</span>}
    </div>
    {bookedEvent && <dialog ref={confirmation} aria-labelledby="booking-title" aria-describedby="booking-details"
      className="max-w-sm text-center" onCancel={() => setBookedEvent(null)}>
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-green-100">
        <CircleCheck aria-hidden="true" className="!h-10 !w-10 text-green-700" />
      </div>
      <h2 id="booking-title">Booking confirmed</h2>
      <p id="booking-details" className="muted my-4 break-words">
        You’re booked for <strong>{bookedEvent.name}</strong>. See My Bookings for details.
      </p>
      <button className="w-full" onClick={() => { confirmation.current?.close(); setBookedEvent(null); }}>Done</button>
    </dialog>}
    {error ? <p role="alert">{error}</p> : loading ? <p className="empty animate-pulse">Loading events…</p> :
      !events.length ? <p className="empty">No events found.</p> :
      <div className="grid gap-5 lg:grid-cols-2">
        {events.map(event => <EventCard key={event.id} event={event} onBooked={() => {
          setBookedEvent(event);
          setFilters(previous => ({ ...previous }));
        }}/>)}
      </div>}
  </>;
}
