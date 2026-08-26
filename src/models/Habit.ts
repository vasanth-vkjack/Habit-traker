import { Schema, model, Document, Types } from "mongoose";

export type FrequencyType = "daily" | "weekdays" | "x_per_week";

export interface IHabit extends Document {
  userId: Types.ObjectId;
  name: string;
  icon: string;
  color: string;
  frequencyType: FrequencyType;
  frequencyConfig?: { weekdays?: number[]; timesPerWeek?: number };
  target?: { label: string; count: number } | null;
  category?: string | null;
  order: number;
  isArchived: boolean;
  reminderTime?: string | null;
  createdAt: Date;
}

const habitSchema = new Schema<IHabit>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true },
  icon: { type: String, default: "✅" },
  color: { type: String, default: "#2E5079" },
  frequencyType: { type: String, enum: ["daily", "weekdays", "x_per_week"], default: "daily" },
  frequencyConfig: {
    weekdays: { type: [Number], default: undefined },
    timesPerWeek: { type: Number, default: undefined },
  },
  target: {
    label: { type: String },
    count: { type: Number },
  },
  category: { type: String, default: null },
  order: { type: Number, default: 0 },
  isArchived: { type: Boolean, default: false },
  reminderTime: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

habitSchema.index({ userId: 1, isArchived: 1 });

export const Habit = model<IHabit>("Habit", habitSchema);
