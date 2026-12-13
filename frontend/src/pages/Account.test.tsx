import { api } from "../api/client";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, it, expect, vi } from "vitest";
import Account from "./Account";
import { AuthProvider } from "../auth/AuthContext";

vi.mock("../api/client", () => ({ api: { post: vi.fn() } }));

function renderPage(register = false) {
  return render(<MemoryRouter><AuthProvider><Account register={register} /></AuthProvider></MemoryRouter>);
}

describe("Account demo access", () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
    localStorage.clear();
  });

  it("lists both demo accounts on the login page", () => {
    renderPage();
    expect(screen.getByRole("button", { name: "Log in as demo admin" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in as demo user" })).toBeInTheDocument();
    expect(screen.getByText("admin@example.com")).toBeInTheDocument();
    expect(screen.getByText("admin123")).toBeInTheDocument();
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
    expect(screen.getByText("user123")).toBeInTheDocument();
  });

  it("signs in with the demo admin account in one click", async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { token: "t", user: { id: "1", email: "admin@example.com", name: "Admin", role: "admin" } } });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Log in as demo admin" }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/api/auth/login", { email: "admin@example.com", password: "admin123" }));
  });

  it("signs in with the demo user account in one click", async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { token: "t", user: { id: "2", email: "user@example.com", name: "User", role: "user" } } });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Log in as demo user" }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/api/auth/login", { email: "user@example.com", password: "user123" }));
  });

  it("shows the login error when a demo account is missing", async () => {
    vi.mocked(api.post).mockRejectedValue({ response: { data: { error: "Invalid credentials" } } });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Log in as demo user" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  });

  it("clears a previous login error when retrying with a demo account", async () => {
    vi.mocked(api.post)
      .mockRejectedValueOnce({ response: { data: { error: "Invalid credentials" } } })
      .mockResolvedValueOnce({ data: { token: "t", user: { id: "1", email: "admin@example.com", name: "Admin", role: "admin" } } });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Log in as demo user" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    fireEvent.click(screen.getByRole("button", { name: "Log in as demo admin" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("does not offer demo access on the register page", () => {
    renderPage(true);
    expect(screen.queryByRole("button", { name: /demo/ })).toBeNull();
    expect(screen.queryByText("Demo access")).toBeNull();
  });
});
