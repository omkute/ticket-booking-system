import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import MyBookings from "./MyBookings";

vi.mock("../api/client", () => ({ api: { get: vi.fn(), post: vi.fn() } }));
import { api } from "../api/client";

describe("MyBookings cancel disabled logic", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("shows Cancel only for confirmed and future event", async () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    const past = new Date(Date.now() - 86400000).toISOString();
    vi.mocked(api.get).mockResolvedValue({
      data: [
        { id: "b1", eventId: "e1", tickets: 2, totalPrice: "200.00", status: "confirmed", bookedAt: new Date().toISOString(), eventDateTime: future, eventName: "Future" },
        { id: "b2", eventId: "e2", tickets: 1, totalPrice: "100.00", status: "confirmed", bookedAt: new Date().toISOString(), eventDateTime: past, eventName: "Past" },
        { id: "b3", eventId: "e3", tickets: 1, totalPrice: "100.00", status: "cancelled", bookedAt: new Date().toISOString(), eventDateTime: future, eventName: "Cancelled" }
      ]
    } as unknown as { data: unknown });
    render(<MyBookings />);
    expect(await screen.findByText(/Booking b1/)).toBeInTheDocument();
    const cancels = screen.getAllByText("Cancel");
    expect(cancels).toHaveLength(2);
    // b1 should be enabled, b2 disabled because past
    expect(cancels[0]).not.toBeDisabled();
    expect(cancels[1]).toBeDisabled();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });

  it("shows empty state", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] } as unknown as { data: unknown });
    render(<MyBookings />);
    expect(await screen.findByText("No bookings yet.")).toBeInTheDocument();
  });
});

it("only cancels after confirming the selected booking in the app", async () => {
  const booking = { id: "b4", tickets: 2, totalPrice: "500", status: "confirmed",
    eventName: "Jazz Evening", bookedAt: new Date().toISOString(),
    eventDateTime: new Date(Date.now() + 86400000).toISOString() };
  vi.mocked(api.get).mockResolvedValueOnce({ data: [booking] })
    .mockResolvedValueOnce({ data: [{ ...booking, status: "cancelled" }] });
  vi.mocked(api.post).mockResolvedValueOnce({ data: {} });
  render(<MyBookings />);
  fireEvent.click(await screen.findByText("Cancel"));
  expect(screen.getByRole("dialog", { name: "Cancel this booking?" })).toHaveTextContent("Jazz Evening");
  fireEvent.click(screen.getByText("Keep booking"));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(api.post).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Cancel"));
  fireEvent.click(screen.getByText("Cancel booking"));
  expect(await screen.findByText("Booking cancelled")).toBeVisible();
  expect(api.post).toHaveBeenCalledWith("/api/bookings/b4/cancel");
  expect(api.post).toHaveBeenCalledTimes(1);
});
