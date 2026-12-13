import type { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "./auth.validation.js";
import * as authService from "./auth.service.js";

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(", ") });
    }
    const result = await authService.register(parsed.data);
    res.status(201).json(result);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      const status = (err as Error & { status?: number }).status!;
      return res.status(status).json({ error: err.message });
    }
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map((i) => i.message).join(", ") });
    }
    const result = await authService.login(parsed.data);
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      const status = (err as Error & { status?: number }).status!;
      return res.status(status).json({ error: err.message });
    }
    next(err);
  }
}
