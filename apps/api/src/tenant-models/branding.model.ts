import { Connection, Schema, Model } from 'mongoose';

export interface IBranding {
  key: string;

  companyName: string;

  logoUrl?: string;
  faviconUrl?: string;

  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;

  fontFamily: string;

  customDomain?: string;

  createdAt: Date;
  updatedAt: Date;
}

const brandingSchema = new Schema<IBranding>(
  {
    key: {
      type: String,
      required: true,
      default: 'default',
      enum: ['default'],
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    logoUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },

    faviconUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },

    primaryColor: {
      type: String,
      required: true,
      default: '#2563EB',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid primary color'],
    },

    secondaryColor: {
      type: String,
      required: true,
      default: '#1E293B',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid secondary color'],
    },

    accentColor: {
      type: String,
      required: true,
      default: '#F59E0B',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid accent color'],
    },

    backgroundColor: {
      type: String,
      required: true,
      default: '#FFFFFF',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid background color'],
    },

    textColor: {
      type: String,
      required: true,
      default: '#111827',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid text color'],
    },

    fontFamily: {
      type: String,
      required: true,
      default: 'Inter',
      trim: true,
      maxlength: 80,
    },

    customDomain: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: 253,
    },
  },
  {
    timestamps: true,
    collection: 'branding',
  },
);

// Only one default branding document per tenant.
brandingSchema.index({ key: 1 }, { unique: true });

export const getBrandingModel = (
  connection: Connection
): Model<IBranding> => {
  return connection.models.Branding || connection.model<IBranding>('Branding', brandingSchema);
};
