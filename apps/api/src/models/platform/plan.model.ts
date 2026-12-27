import { Connection, Schema, Model } from 'mongoose';

export type BillingInterval = 'monthly' | 'yearly';

export interface IPlanLimits {
  maxUsers: number | null;
  maxProjects: number | null;
  storageLimitMb: number | null;
  apiRequestsPerMonth: number | null;
}

export interface IPlan {
  name: string;
  code: string;
  description?: string;

  priceInMinorUnits: number;
  currency: string;
  billingInterval: BillingInterval;

  features: string[];
  limits: IPlanLimits;

  isActive: boolean;
  isPublic: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<IPlan>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Please enter a valid plan code'],
      maxlength: 50,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    // Store price in the smallest currency unit.
    // Example: INR 499 = 49900 paise.
    priceInMinorUnits: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Price must be an integer',
      },
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{3}$/, 'Currency must be a valid three-letter code'],
      default: 'INR',
    },

    billingInterval: {
      type: String,
      enum: ['monthly', 'yearly'],
      required: true,
      default: 'monthly',
    },

    features: {
      type: [String],
      default: [],
    },

    limits: {
      maxUsers: {
        type: Number,
        min: 0,
        default: null,
      },

      maxProjects: {
        type: Number,
        min: 0,
        default: null,
      },

      storageLimitMb: {
        type: Number,
        min: 0,
        default: null,
      },

      apiRequestsPerMonth: {
        type: Number,
        min: 0,
        default: null,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'plans',
  },
);

// Plan codes must be unique.
planSchema.index({ code: 1 }, { unique: true });

// Find plans available to customers.
planSchema.index({
  isActive: 1,
  isPublic: 1,
});

export const getPlanModel = (
  connection: Connection
): Model<IPlan> => {
  return connection.models.Plan || connection.model<IPlan>('Plan', planSchema);
};
