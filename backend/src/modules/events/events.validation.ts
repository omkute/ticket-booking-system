import { z } from "zod";

const categoryEnum = z.enum(["concert", "conference", "sports", "theatre"]);

export const createEventSchema = z.object({
  eventCode: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: categoryEnum,
  dateTime: z.string().refine((v) => !isNaN(Date.parse(v)), { message: "Invalid dateTime" }),
  price: z.number().min(0),
  seatsAvailable: z.number().int().min(0)
});

export const updateEventSchema = z.object({
  eventCode: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  venue: z.string().min(1).optional(),
  category: categoryEnum.optional(),
  dateTime: z.string().refine((v) => !isNaN(Date.parse(v)), { message: "Invalid dateTime" }).optional(),
  price: z.number().min(0).optional(),
  seatsAvailable: z.number().int().min(0).optional()
});

export const searchSchema = z.object({
  name: z.string().optional(),
  venue: z.string().optional(),
  category: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional()
});
