import { Request, Response } from "express";
import { z } from "zod";
import { DailyEntry } from "../models/DailyEntry";
import { asyncHandler, ApiError } from "../middleware/errorHandler";

function monthRange(month: number, year: number) {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

export const listDailyEntries = asyncHandler(async (req: Request, res: Response) => {
  const month = Number(req.query.month);
  const year = Number(req.query.year);
  if (!month || !year) throw new ApiError(400, "month and year query params are required");

  const { start, end } = monthRange(month, year);
  const entries = await DailyEntry.find({
    userId: req.userId,
    date: { $gte: start, $lte: end },
  });
  res.json(entries);
});

const upsertSchema = z.object({
  date: z.string(),
  mood: z.number().min(1).max(10).optional(),
  motivation: z.number().min(1).max(10).optional(),
  mentalState: z.number().min(1).max(10).optional(),
  mentalStateNote: z.string().optional(),
});

export const upsertDailyEntry = asyncHandler(async (req: Request, res: Response) => {
  const payload = upsertSchema.parse(req.body);
  const entry = await DailyEntry.findOneAndUpdate(
    { date: payload.date, userId: req.userId },
    { ...payload, userId: req.userId },
    { new: true, upsert: true }
  );
  res.json(entry);
});