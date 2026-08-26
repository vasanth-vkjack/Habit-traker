import { Request, Response } from "express";
import { z } from "zod";
import { Habit } from "../models/Habit";
import { asyncHandler, ApiError } from "../middleware/errorHandler";

const habitSchema = z.object({
  name: z.string().min(1),
  icon: z.string().optional(),
  color: z.string().optional(),
  frequencyType: z.enum(["daily", "weekdays", "x_per_week"]).default("daily"),
  frequencyConfig: z
    .object({ weekdays: z.array(z.number()).optional(), timesPerWeek: z.number().optional() })
    .optional(),
  target: z.object({ label: z.string(), count: z.number() }).nullable().optional(),
  category: z.string().nullable().optional(),
  reminderTime: z.string().nullable().optional(),
});

export const listHabits = asyncHandler(async (req: Request, res: Response) => {
  const habits = await Habit.find({ userId: req.userId, isArchived: false }).sort({ order: 1 });
  res.json(habits);
});

export const createHabit = asyncHandler(async (req: Request, res: Response) => {
  const payload = habitSchema.parse(req.body);
  const count = await Habit.countDocuments({ userId: req.userId });
  const habit = await Habit.create({ ...payload, userId: req.userId, order: count });
  res.status(201).json(habit);
});

export const updateHabit = asyncHandler(async (req: Request, res: Response) => {
  const payload = habitSchema.partial().parse(req.body);
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    payload,
    { new: true }
  );
  if (!habit) throw new ApiError(404, "Habit not found");
  res.json(habit);
});

export const archiveHabit = asyncHandler(async (req: Request, res: Response) => {
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { isArchived: true },
    { new: true }
  );
  if (!habit) throw new ApiError(404, "Habit not found");
  res.json(habit);
});

export const deleteHabit = asyncHandler(async (req: Request, res: Response) => {
  const result = await Habit.deleteOne({ _id: req.params.id, userId: req.userId });
  if (result.deletedCount === 0) throw new ApiError(404, "Habit not found");
  res.status(204).send();
});

const reorderSchema = z.object({
  order: z.array(z.object({ id: z.string(), order: z.number() })),
});

export const reorderHabits = asyncHandler(async (req: Request, res: Response) => {
  const { order } = reorderSchema.parse(req.body);
  await Promise.all(
    order.map(({ id, order: pos }) =>
      Habit.updateOne({ _id: id, userId: req.userId }, { order: pos })
    )
  );
  res.status(204).send();
});
