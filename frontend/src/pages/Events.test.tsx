import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Events from "./Events";

vi.mock("../api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }) } }));
vi.mock("../components/EventCard", () => ({ default: () => <div>Card</div> }));
import { api } from "../api/client";

describe("Events page", () => {
  it("shows empty state when no events", async () => {
    render(<Events />);
    expect(await screen.findByText("No events found.")).toBeInTheDocument();
    expect(screen.getByText("Search")).toBeInTheDocument();
  });
});

it("filters by category immediately and clears the active query", async () => {
  render(<Events />);
  await screen.findByText("No events found.");
  fireEvent.click(screen.getByRole("button", { name: "Concert" }));
  await waitFor(() => expect(api.get).toHaveBeenLastCalledWith("/api/events/search?category=concert"));
  fireEvent.click(screen.getByText("Clear"));
  await waitFor(() => expect(api.get).toHaveBeenLastCalledWith("/api/events"));
});
