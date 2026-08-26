import { Schema, model, Document, Types } from "mongoose";

export interface IDailyEntry extends Document {
  userId: Types.ObjectId;
  date: string; // ISO yyyy-mm-dd
  mood?: number | null;
  motivation?: number | null;
  mentalState?: number | null;
  mentalStateNote?: string | null;
}

const dailyEntrySchema = new Schema<IDailyEntry>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true },
  mood: { type: Number, min: 1, max: 10, default: null },
  motivation: { type: Number, min: 1, max: 10, default: null },
  mentalState: { type: Number, min: 1, max: 10, default: null },
  mentalStateNote: { type: String, default: null },
});

dailyEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyEntry = model<IDailyEntry>("DailyEntry", dailyEntrySchema);