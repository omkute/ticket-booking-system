import type { Request, Response, NextFunction } from "express";
import * as service from "./bookings.service.js";

export async function book(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as Request & { user?: { id: string } }).user!;
    const tickets = req.body.tickets;
    const result = await service.bookTickets(user.id, req.params.id, tickets);
    res.status(201).json(result);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction) {
  try {
    const seats = req.body.seats;
    const result = await service.addSeats(req.params.id, seats);
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}

export async function listMine(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as Request & { user?: { id: string } }).user!;
    const bookings = await service.getUserBookings(user.id);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as Request & { user?: { id: string } }).user!;
    const result = await service.cancelBooking(user.id, req.params.id);
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      return res.status((err as Error & { status?: number }).status!).json({ error: err.message });
    }
    next(err);
  }
}
