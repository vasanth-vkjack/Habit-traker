import { Request, Response } from "express";
import { z } from "zod";
import { HabitLog } from "../models/HabitLog";
import { asyncHandler, ApiError } from "../middleware/errorHandler";

function monthRange(month: number, year: number) {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

export const listLogs = asyncHandler(async (req: Request, res: Response) => {
  const month = Number(req.query.month);
  const year = Number(req.query.year);
  if (!month || !year) throw new ApiError(400, "month and year query params are required");

  const { start, end } = monthRange(month, year);
  const logs = await HabitLog.find({
    userId: req.userId,
    date: { $gte: start, $lte: end },
  });
  res.json(logs);
});

const upsertSchema = z.object({
  habitId: z.string(),
  date: z.string(), // yyyy-mm-dd
  status: z.enum(["done", "partial", "skipped"]),
  value: z.number().optional(),
  note: z.string().optional(),
});

// One call handles "toggle a checkbox" for the grid — upsert on {habitId, date}
export const upsertLog = asyncHandler(async (req: Request, res: Response) => {
  const payload = upsertSchema.parse(req.body);
  const log = await HabitLog.findOneAndUpdate(
    { habitId: payload.habitId, date: payload.date, userId: req.userId },
    { ...payload, userId: req.userId },
    { new: true, upsert: true }
  );
  res.json(log);
});

export const updateLog = asyncHandler(async (req: Request, res: Response) => {
  const payload = upsertSchema.partial().parse(req.body);
  const log = await HabitLog.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    payload,
    { new: true }
  );
  if (!log) throw new ApiError(404, "Log not found");
  res.json(log);
});
