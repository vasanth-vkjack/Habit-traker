import { Request, Response } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { Habit } from "../models/Habit";
import { HabitLog } from "../models/HabitLog";
import { DailyEntry } from "../models/DailyEntry";
import { RefreshToken } from "../models/RefreshToken";
import { asyncHandler, ApiError } from "../middleware/errorHandler";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await User.findById(req.userId).select("-passwordHash");
    if (!user) throw new ApiError(404, "User not found");
    res.json(user);
});

const updateMeSchema = z.object({
    name: z.string().min(1).optional(),
    avatar: z.string().nullable().optional(),
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
    const payload = updateMeSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(req.userId, payload, { new: true }).select("-passwordHash");
    if (!user) throw new ApiError(404, "User not found");
    res.json(user);
});

const settingsSchema = z.object({
    weekStartDay: z.union([z.literal(0), z.literal(1)]).optional(),
    defaultReminderTime: z.string().nullable().optional(),
    compactMode: z.boolean().optional(),
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
    const payload = settingsSchema.parse(req.body);
    const set: Record<string, unknown> = {};
    Object.entries(payload).forEach(([key, value]) => {
        set[`settings.${key}`] = value;
    });

    const user = await User.findByIdAndUpdate(req.userId, { $set: set }, { new: true }).select("-passwordHash");
    if (!user) throw new ApiError(404, "User not found");
    res.json(user);
});

// Full data export — habits, logs, and daily entries as JSON
export const exportData = asyncHandler(async (req: Request, res: Response) => {
    const [habits, logs, dailyEntries] = await Promise.all([
        Habit.find({ userId: req.userId }),
        HabitLog.find({ userId: req.userId }),
        DailyEntry.find({ userId: req.userId }),
    ]);

    res.setHeader("Content-Disposition", "attachment; filename=habit-tracker-export.json");
    res.json({ exportedAt: new Date().toISOString(), habits, logs, dailyEntries });
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
    await Promise.all([
        Habit.deleteMany({ userId: req.userId }),
        HabitLog.deleteMany({ userId: req.userId }),
        DailyEntry.deleteMany({ userId: req.userId }),
        RefreshToken.deleteMany({ userId: req.userId }),
        User.findByIdAndDelete(req.userId),
    ]);

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.status(204).send();
});