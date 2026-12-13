import { useEffect, useState } from "react";
import { api } from "../api/client";

interface Booking {
  id: string;
  eventId: string;
  tickets: number;
  totalPrice: string;
  status: string;
  bookedAt: string;
  eventDateTime?: string;
  eventName?: string;
  eventCode?: string;
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/bookings/me");
      setBookings(data);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    if (!confirm("Cancel this booking?")) return;
    setCancelling(id);
    try {
      await api.post(`/api/bookings/${id}/cancel`);
      await load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Cancel failed");
    } finally {
      setCancelling(null);
    }
  }

  function canCancel(b: Booking) {
    if (b.status !== "confirmed") return false;
    if (!b.eventDateTime) return true; // fallback: allow if unknown (backend will validate)
    return new Date(b.eventDateTime) > new Date();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-4">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-900">My Bookings</h2>
      {error && <p className="text-red-600 text-sm mb-3 bg-red-50 border border-red-200 px-3 py-2 rounded" role="alert">{error}</p>}
      {loading && <p className="text-gray-500">Loading bookings…</p>}
      {!loading && bookings.length === 0 && !error && <p className="text-gray-500">No bookings yet.</p>}
      {!loading && bookings.length > 0 && (
        <div className="space-y-3">
          {bookings.map((b) => {
            const cancelDisabled = !canCancel(b) || cancelling === b.id;
            return (
              <div key={b.id} className="flex flex-col gap-2 rounded-3xl bg-white p-4 shadow-md ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium truncate">Booking {b.id.slice(0, 8)} • {b.tickets} tickets • ₹{b.totalPrice} {b.eventName ? `• ${b.eventName}` : ""}</p>
                  <p className="text-sm text-gray-500">{b.status} • {new Date(b.bookedAt).toLocaleString()} {b.eventDateTime ? `• Event: ${new Date(b.eventDateTime).toLocaleString()}` : ""}</p>
                </div>
                {b.status === "confirmed" ? (
                  <button
                    onClick={() => cancel(b.id)}
                    disabled={cancelDisabled}
                    title={!canCancel(b) ? "Cannot cancel past or non-confirmed booking" : undefined}
                    className={`px-3 py-1 rounded text-sm shrink-0 ${cancelDisabled ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-red-600 hover:bg-red-700 text-white"}`}
                  >
                    {cancelling === b.id ? "Cancelling…" : "Cancel"}
                  </button>
                ) : (
                  <span className="text-sm text-gray-400 px-3 py-1">Cancelled</span>
                )}
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
