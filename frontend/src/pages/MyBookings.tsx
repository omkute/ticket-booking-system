import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function MyBookings() {
  const [bookings, setBookings] = useState<{ id: string; eventId: string; tickets: number; totalPrice: string; status: string; bookedAt: string }[]>([]);

  async function load() { const { data } = await api.get("/api/bookings/me"); setBookings(data); }
  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    await api.post(`/api/bookings/${id}/cancel`);
    load();
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">My Bookings</h2>
      {bookings.length === 0 ? <p>No bookings yet.</p> : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="border p-3 rounded bg-white flex justify-between items-center">
              <div>
                <p className="font-medium">Booking {b.id.slice(0, 8)} • {b.tickets} tickets • ₹{b.totalPrice}</p>
                <p className="text-sm text-gray-500">{b.status} • {new Date(b.bookedAt).toLocaleString()}</p>
              </div>
              {b.status === "confirmed" && <button onClick={() => cancel(b.id)} className="bg-red-600 text-white px-3 py-1 rounded">Cancel</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
