import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("defaults API requests to http://localhost:4000 when VITE_API_URL is unset", async () => {
  vi.stubEnv("VITE_API_URL", "");
  vi.resetModules();
  const { api } = await import("./client");
  expect(api.getUri({ url: "/api/events/search", params: { name: "Jazz" } }))
    .toBe("http://localhost:4000/api/events/search?name=Jazz");
});

it("uses VITE_API_URL when configured for a separate backend domain", async () => {
  vi.stubEnv("VITE_API_URL", "https://backend.example.com");
  vi.resetModules();
  const { api } = await import("./client");
  expect(api.getUri({ url: "/api/events/search", params: { name: "Jazz" } }))
    .toBe("https://backend.example.com/api/events/search?name=Jazz");
});
