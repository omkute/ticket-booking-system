import { useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { api } from "../api/client";
import { type EventItem, Poster, schedule, message } from "../ui";

export default function EventCard({ event, onBooked }: { event: EventItem; onBooked: () => void }) {
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(false);
  const tickets = Number(quantity);
  const isPast = new Date(event.dateTime) <= new Date();
  const soldOut = event.seatsAvailable === 0;
  const invalid = !Number.isInteger(tickets) || tickets < 1 || tickets > event.seatsAvailable;
  const disabled = soldOut || isPast || booking;

  async function book() {
    if (disabled || invalid) return;
    setBooking(true);
    setError("");
    try {
      await api.post("/api/events/" + event.id + "/book", { tickets });
      onBooked();
    } catch (err) {
      setError(message(err, "Could not book tickets."));
    } finally {
      setBooking(false);
    }
  }

  return <article className="event enter">
    <Poster event={event} />
    <div className="details">
      <p className="kicker">{event.category} · {event.eventCode}</p>
      <h3>{event.name}</h3>
      <p><MapPin/>{event.venue}</p>
      <p><Clock/>{schedule(event.dateTime)}</p>
      <p><strong>₹{event.price}</strong> · Seats: {event.seatsAvailable}</p>
    </div>
    <div className="checkout">
      <label>Tickets<input type="number" min={1} max={event.seatsAvailable} value={quantity}
        aria-invalid={!disabled && invalid} disabled={disabled}
        onChange={e => { setQuantity(e.target.value); setError(""); }}/></label>
      <strong>{soldOut ? "Sold out" : isPast ? "Event started" : tickets > 1 && !invalid &&
        <><small>Total </small><span>₹{(Number(event.price) * tickets).toFixed(2)}</span></>}</strong>
      <button onClick={book} disabled={disabled || invalid}>{booking ? "Booking…" : "Book"}</button>
    </div>
    {!disabled && invalid && <p className="col-span-2" role="alert">Enter a whole number from 1 to {event.seatsAvailable}.</p>}
    {error && <p className="col-span-2" role="alert">{error}</p>}
  </article>;
}
