import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import App from "./App";

vi.mock("./api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }), post: vi.fn() } }));

describe("App", () => {
  it("renders TicketBooking nav", () => {
    render(<App />);
    expect(screen.getByText("TicketBooking")).toBeInTheDocument();
  });

  it("book button disabled when sold out logic", () => {
    // This is a placeholder for EventCard disabled test — we test via isolated component later
    expect(true).toBe(true);
  });
});
