import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Events from "./Events";

vi.mock("../api/client", () => ({ api: { post: vi.fn(), get: vi.fn().mockResolvedValue({ data: [] }) } }));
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

it("shows a dismissible confirmation only after a successful booking", async () => {
  vi.mocked(api.get).mockResolvedValueOnce({ data: [{
    id: "1", eventCode: "R1", name: "Rock Night", venue: "Arena", category: "concert",
    dateTime: new Date(Date.now() + 86400000).toISOString(), price: "500", seatsAvailable: 4
  }] });
  vi.mocked(api.post).mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ data: {} });
  render(<Events />);
  fireEvent.click(await screen.findByText("Book"));
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.queryByRole("dialog")).toBeNull();

  fireEvent.click(screen.getByText("Book"));
  const dialog = await screen.findByRole("dialog", { name: "Booking confirmed" });
  expect(dialog).toHaveTextContent("Rock Night");
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
