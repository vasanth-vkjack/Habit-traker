import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  settings: {
    weekStartDay: 0 | 1; // 0 = Sunday, 1 = Monday
    defaultReminderTime: string | null; // "HH:mm", used as the default when creating a new habit
    compactMode: boolean; // denser grid rows/fonts
  };
  createdAt: Date;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: null },
  settings: {
    weekStartDay: { type: Number, enum: [0, 1], default: 0 },
    defaultReminderTime: { type: String, default: null },
    compactMode: { type: Boolean, default: false },
  },
  createdAt: { type: Date, default: Date.now },
});

export const User = model<IUser>("User", userSchema);