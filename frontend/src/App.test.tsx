import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import App from "./App";

vi.mock("./api/client", () => ({ api: { get: vi.fn().mockResolvedValue({ data: [] }), post: vi.fn() } }));

describe("App", () => {
  it("renders TicketBooking nav", () => {
    render(<App />);
    expect(screen.getByRole("link", { name: "TicketBooking" })).toBeInTheDocument();
  });

  it("takes guests to the login form before fetching protected events", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("link", { name: "Login" }));
    expect(await screen.findByLabelText("Email")).toBeRequired();
    expect(screen.getByLabelText("Password")).toBeRequired();
  });
});
