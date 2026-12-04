import { Schema, type Document } from 'mongoose';

export interface PermissionDocument extends Document {
  key: string;
  resource: string;
  action: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const PermissionSchema = new Schema<PermissionDocument>(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    resource: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
  },
  { timestamps: true, collection: 'permissions' },
);
