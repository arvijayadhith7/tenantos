import { Schema, type Document } from 'mongoose';

export interface RoleDocument extends Document {
  name: string;
  description?: string;
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const RoleSchema = new Schema<RoleDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'roles' },
);
