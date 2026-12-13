import type { Request, Response, NextFunction } from "express";
import { createEventSchema, updateEventSchema } from "./events.validation.js";
import * as service from "./events.service.js";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(", ") });
    const event = await service.createEvent(parsed.data);
    res.status(201).json(event);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(", ") });
    const event = await service.updateEvent(req.params.id, parsed.data);
    res.json(event);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteEvent(req.params.id);
    res.status(204).send();
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const events = await service.listEvents();
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const events = await service.searchEvents(req.query as Record<string, string | undefined>);
    res.json(events);
  } catch (err) {
    next(err);
  }
}
