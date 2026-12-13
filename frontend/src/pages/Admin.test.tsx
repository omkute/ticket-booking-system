import { api } from "../api/client";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Admin from "./Admin";

vi.mock("../api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }), post: vi.fn().mockResolvedValue({}), put: vi.fn().mockResolvedValue({}), delete: vi.fn().mockResolvedValue({}) } }));

describe("Admin", () => {
  it("shows the create action and empty state", async () => {
    render(<Admin />);
    expect(screen.getByText("Admin — Manage Events")).toBeInTheDocument();
    expect(screen.getByText("Add Event")).toBeInTheDocument();
    expect(await screen.findByText("No events yet. Add one above.")).toBeInTheDocument();
  });
});

it("adds seats from the dashboard and refreshes availability", async () => {
  vi.mocked(api.get).mockResolvedValueOnce({ data: [{ id: "42", category: "concert", name: "Duet", dateTime: "2035-01-01", seatsAvailable: 4 }] });
  vi.mocked(api.post).mockResolvedValueOnce({ data: { seatsAvailable: 7 } });
  render(<Admin />);
  vi.mocked(api.get).mockResolvedValueOnce({ data: [{ id: "42", category: "concert", name: "Duet", dateTime: "2035-01-01", seatsAvailable: 7 }] });
  fireEvent.click(await screen.findByText("Add seats"));
  fireEvent.change(screen.getByLabelText("Seats to add"), { target: { value: "3" } });
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() => expect(api.post).toHaveBeenCalledWith("/api/events/42/add-seats", { seats: 3 }));
  expect(await screen.findByText("7 seats")).toBeVisible();
});
