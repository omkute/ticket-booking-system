import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import EventCard from "./EventCard";

vi.mock("../api/client", () => ({ api: { post: vi.fn() } }));

describe("EventCard", () => {
  it("disables Book when sold out", () => {
    const event = { id: "1", eventCode: "EVT001", name: "Concert", venue: "Arena", category: "concert", dateTime: new Date(Date.now() + 86400000).toISOString(), price: "100.00", seatsAvailable: 0 };
    render(<EventCard event={event} onBooked={() => {}} />);
    expect(screen.getByText("Book")).toBeDisabled();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });

  it("disables Book when past event", () => {
    const event = { id: "1", eventCode: "EVT001", name: "Past", venue: "Arena", category: "concert", dateTime: new Date(Date.now() - 86400000).toISOString(), price: "100.00", seatsAvailable: 10 };
    render(<EventCard event={event} onBooked={() => {}} />);
    expect(screen.getByText("Book")).toBeDisabled();
    expect(screen.getByText("Event started")).toBeInTheDocument();
  });
});
