export interface EventItem {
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

export const categories = ["concert", "conference", "sports", "theatre"];

export function message(err: unknown, fallback: string) {
  return (err as { response?: { data?: { error?: string } } })?.response?.data?.error || fallback;
}

export function schedule(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function Poster({ event }: { event: EventItem }) {
  const date = new Date(event.dateTime);
  return <div aria-hidden="true" className={"poster " + event.category}>
    <span>{date.toLocaleString("en-IN", { month: "short" })}<b>{date.getDate()}</b></span>
  </div>;
}
