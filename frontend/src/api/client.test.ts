import { expect, it } from "vitest";
import { api } from "./client";

it("keeps browser API requests on the current origin with the /api prefix", () => {
  expect(api.getUri({ url: "/api/events/search", params: { name: "Jazz" } }))
    .toBe("/api/events/search?name=Jazz");
});
