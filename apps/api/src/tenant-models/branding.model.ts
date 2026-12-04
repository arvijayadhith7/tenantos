import { Schema, type Document } from 'mongoose';

export interface BrandingDocument extends Document {
  displayName: string;
  logoUrl?: string;
  primaryColor: string;
  accentColor: string;
  updatedAt: Date;
  createdAt: Date;
}

export const BrandingSchema = new Schema<BrandingDocument>(
  {
    displayName: { type: String, required: true, trim: true },
    logoUrl: { type: String, trim: true },
    primaryColor: { type: String, default: '#0f172a' },
    accentColor: { type: String, default: '#2563eb' },
  },
  { timestamps: true, collection: 'branding' },
);
