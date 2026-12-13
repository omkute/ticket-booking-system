import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { api } from "../api/client";
import { categories, type EventItem, message, Poster, schedule } from "../ui";

type Action = { title: "Add Event"; event?: undefined } |
  { title: "Edit" | "Delete" | "Add seats"; event: EventItem };

function localTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16);
}

function Editor({ action, close, saved }: {
  action: Action;
  close: () => void;
  saved: (notice: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { title, event } = action;
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const url = "/api/events" + (event ? "/" + event.id : "");
    setBusy(true);
    try {
      if (title === "Delete") {
        await api.delete(url);
        saved("Event deleted.");
      } else if (title === "Add seats") {
        const seats = Number(fields.seats);
        const { data } = await api.post(url + "/add-seats", { seats });
        saved("Available now: " + (data.seatsAvailable ?? event.seatsAvailable + seats) + " seats");
      } else {
        const payload = { ...fields, price: Number(fields.price), seatsAvailable: Number(fields.seatsAvailable),
          dateTime: event && fields.dateTime === localTime(event.dateTime) ? event.dateTime : new Date(String(fields.dateTime)).toISOString() };
        if (event) await api.put(url, payload);
        else await api.post(url, payload);
        saved(event ? "Event updated." : "Event created.");
      }
    } catch (err) {
      setError(message(err, "Unable to save changes."));
      setBusy(false);
    }
  }

  return <dialog ref={dialog} aria-labelledby="action" onCancel={e => busy ? e.preventDefault() : close()}>
    <div className="flex justify-between items-center gap-3 mb-5">
      <h2 id="action">{title}{event && " · " + event.name}</h2>
      <button className="outline-btn" aria-label="Close" disabled={busy} onClick={close}><X/></button>
    </div>
    <form onSubmit={submit}>
      {title === "Delete" ? <p>Delete this event? This cannot be undone.</p> :
        title === "Add seats" ? <label>Seats to add<input required name="seats" type="number" min="1" /></label> :
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">Name<input required name="name" defaultValue={event?.name}/></label>
          <label>Event Code<input required name="eventCode" defaultValue={event?.eventCode}/></label>
          <label>Category<select name="category" defaultValue={event?.category}>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select></label>
          <label>Venue<input required name="venue" defaultValue={event?.venue}/></label>
          <label>Date and time<input required name="dateTime" type="datetime-local" defaultValue={event && localTime(event.dateTime)}/></label>
          <label>Price (₹)<input required name="price" type="number" min="0" step="0.01" defaultValue={event?.price}/></label>
          <label>Seats<input required name="seatsAvailable" type="number" min="0" defaultValue={event?.seatsAvailable}/></label>
        </div>}
      {error && <p role="alert">{error}</p>}
      <div className="flex justify-end gap-2 mt-6">
        <button className="outline-btn" type="button" disabled={busy} onClick={close}>Cancel</button>
        <button disabled={busy} className={title === "Delete" ? "danger" : ""}>{title === "Delete" ? "Delete" : "Save"}</button>
      </div>
    </form>
  </dialog>;
}

export default function Admin() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/events");
      setEvents(data);
    } catch (err) {
      setError(message(err, "Failed to load events"));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  return <>
    <section className="hero">
      <div className="flex flex-wrap justify-between gap-4 items-center">
        <h1>Admin Dashboard</h1>
        <button disabled={loading} onClick={() => setAction({ title: "Add Event" })}><Plus/>Add Event</button>
      </div>
      {!error && !loading && <div className="stats enter">
        <p><b>{events.length}</b>Upcoming events</p>
        <p><b>{events.reduce((total, event) => total + event.seatsAvailable, 0)}</b>Available seats</p>
        <p><b>{events.filter(event => !event.seatsAvailable).length}</b>Sold out</p>
      </div>}
    </section>
    <div className="section-title"><h2>Admin — Manage Events</h2></div>
    {notice && <p role="status">{notice}</p>}
    {error ? <p role="alert">{error}</p> : loading ? <p>Loading events…</p> :
      !events.length ? <p className="empty">No events yet. Add one above.</p> :
      events.map(event => <article className="row enter" key={event.id}>
        <Poster event={event}/>
        <div className="details flex-1">
          <p className="kicker">{event.eventCode} · {event.category}</p>
          <h3>{event.name}</h3>
          <p>{event.venue} · {schedule(event.dateTime)}</p>
          <p>₹{event.price} · <strong>{event.seatsAvailable} seats</strong></p>
        </div>
        <div className="actions">
          {(["Edit", "Add seats", "Delete"] as const).map(title =>
            <button key={title} className={title === "Delete" ? "danger" : "outline-btn"}
              onClick={() => setAction({ title, event })}>{title}</button>)}
        </div>
      </article>)}
    {action && <Editor action={action} close={() => setAction(null)}
      saved={text => { setAction(null); setNotice(text); load(); }}/>}
  </>;
}
