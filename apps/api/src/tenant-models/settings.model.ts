import { Schema, type Document } from 'mongoose';

export interface SettingsDocument extends Document {
  key: string;
  value: unknown;
  createdAt: Date;
  updatedAt: Date;
}

export const SettingsSchema = new Schema<SettingsDocument>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: 'settings' },
);
