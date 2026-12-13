import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Events from "./Events";

vi.mock("../api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }) } }));
vi.mock("../components/EventCard", () => ({ default: () => <div>Card</div> }));
vi.mock("../components/SearchBar", () => ({ default: () => <div>Search</div> }));

describe("Events page", () => {
  it("shows empty state when no events", async () => {
    render(<Events />);
    expect(await screen.findByText("No events found.")).toBeInTheDocument();
    expect(screen.getByText("Search")).toBeInTheDocument();
  });
});
