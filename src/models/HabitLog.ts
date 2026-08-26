import { Schema, model, Document, Types } from "mongoose";

export type LogStatus = "done" | "partial" | "skipped";

export interface IHabitLog extends Document {
  habitId: Types.ObjectId;
  userId: Types.ObjectId;
  date: string; // ISO yyyy-mm-dd, timezone-safe string rather than Date
  status: LogStatus;
  value?: number | null;
  note?: string | null;
}

const habitLogSchema = new Schema<IHabitLog>({
  habitId: { type: Schema.Types.ObjectId, ref: "Habit", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["done", "partial", "skipped"], default: "done" },
  value: { type: Number, default: null },
  note: { type: String, default: null },
});

// One log per habit per day; fast month-range queries.
habitLogSchema.index({ habitId: 1, date: 1 }, { unique: true });
habitLogSchema.index({ userId: 1, date: 1 });

export const HabitLog = model<IHabitLog>("HabitLog", habitLogSchema);
