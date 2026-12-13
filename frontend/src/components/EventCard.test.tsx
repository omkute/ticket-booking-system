import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import EventCard from "./EventCard";

vi.mock("../api/client", () => ({ api: { post: vi.fn() } }));

describe("EventCard", () => {
  it("disables Book when sold out", () => {
    const event = { id: "1", eventCode: "EVT001", name: "Concert", venue: "Arena", category: "concert", dateTime: new Date(Date.now() + 86400000).toISOString(), price: "100.00", seatsAvailable: 0 };
    render(<EventCard event={event} onBooked={() => {}} />);
    expect(screen.getByText("Book")).toBeDisabled();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByText(/₹100/)).toBeInTheDocument();
    expect(screen.getByText(/Seats: 0/)).toBeInTheDocument();
  });

  it("disables Book when past event", () => {
    const event = { id: "1", eventCode: "EVT001", name: "Past", venue: "Arena", category: "concert", dateTime: new Date(Date.now() - 86400000).toISOString(), price: "100.00", seatsAvailable: 10 };
    render(<EventCard event={event} onBooked={() => {}} />);
    expect(screen.getByText("Book")).toBeDisabled();
    expect(screen.getByText("Event started")).toBeInTheDocument();
  });

  it("enables Book and shows price/seats when available", () => {
    const event = { id: "1", eventCode: "EVT002", name: "Live", venue: "Hall", category: "theatre", dateTime: new Date(Date.now() + 86400000).toISOString(), price: "250.50", seatsAvailable: 5 };
    render(<EventCard event={event} onBooked={() => {}} />);
    expect(screen.getByText("Book")).not.toBeDisabled();
    expect(screen.getByText(/₹250/)).toBeInTheDocument();
    expect(screen.getByText(/Seats: 5/)).toBeInTheDocument();
  });
});

it("shows the ticket total and blocks fractional and excess quantities", () => {
  const event = { id: "2", eventCode: "D", name: "Duet", venue: "Hall", category: "concert", dateTime: new Date(Date.now() + 86400000).toISOString(), price: "12.50", seatsAvailable: 2 };
  render(<EventCard event={event} onBooked={vi.fn()} />);
  const quantity = screen.getByLabelText("Tickets");
  for (const value of ["1.5", "3", "0"]) {
    fireEvent.change(quantity, { target: { value } });
    expect(screen.getByText("Book")).toBeDisabled();
  }
  fireEvent.change(quantity, { target: { value: "2" } });
  expect(screen.getByText("₹25.00")).toBeVisible();
  expect(screen.getByText("Book")).toBeEnabled();
});
