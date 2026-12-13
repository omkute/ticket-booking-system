import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Admin from "./Admin";

vi.mock("../api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }), post: vi.fn().mockResolvedValue({}), put: vi.fn().mockResolvedValue({}), delete: vi.fn().mockResolvedValue({}) } }));

describe("Admin", () => {
  it("renders Add Event form and empty state", async () => {
    render(<Admin />);
    expect(screen.getByText("Admin — Manage Events")).toBeInTheDocument();
    expect(screen.getByText("Add Event")).toBeInTheDocument();
    expect(await screen.findByText("No events yet. Add one above.")).toBeInTheDocument();
  });
});
