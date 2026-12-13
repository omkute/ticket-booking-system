import * as repo from "./event.repository.js";

export async function createEvent(data: { eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number }) {
  const existing = await repo.findByCode(data.eventCode);
  if (existing) {
    const err: Error & { status?: number } = new Error("Event code already exists");
    err.status = 409;
    throw err;
  }
  return repo.create(data);
}

export async function updateEvent(id: string, data: Partial<{ eventCode: string; name: string; venue: string; category: string; dateTime: string; price: number; seatsAvailable: number }>) {
  const existing = await repo.findById(id);
  if (!existing) {
    const err: Error & { status?: number } = new Error("Event not found");
    err.status = 404;
    throw err;
  }
  if (data.eventCode && data.eventCode !== existing.eventCode) {
    const dup = await repo.findByCode(data.eventCode);
    if (dup) {
      const err: Error & { status?: number } = new Error("Event code already exists");
      err.status = 409;
      throw err;
    }
  }
  const updated = await repo.update(id, data);
  return updated;
}

export async function deleteEvent(id: string) {
  const existing = await repo.findById(id);
  if (!existing) {
    const err: Error & { status?: number } = new Error("Event not found");
    err.status = 404;
    throw err;
  }
  await repo.remove(id);
}

export async function listEvents() {
  return repo.listUpcoming();
}

export async function searchEvents(filters: Record<string, string | undefined>) {
  return repo.search(filters);
}
