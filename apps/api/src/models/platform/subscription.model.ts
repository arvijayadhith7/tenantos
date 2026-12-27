import { Connection, Schema, Model, Types } from 'mongoose';

export type SubscriptionStatus =
  | 'incomplete'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'expired';

export type SubscriptionBillingInterval = 'monthly' | 'yearly';

export type SubscriptionProvider = 'razorpay' | 'stripe';

export interface ISubscription {
  tenantId: Types.ObjectId;
  planId: Types.ObjectId;
  billingCustomerId: Types.ObjectId;

  provider: SubscriptionProvider;
  providerSubscriptionId: string;

  status: SubscriptionStatus;
  billingInterval: SubscriptionBillingInterval;

  priceInMinorUnits: number;
  currency: string;

  currentPeriodStart: Date;
  currentPeriodEnd: Date;

  trialEndsAt?: Date;

  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    planId: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
      required: true,
    },

    billingCustomerId: {
      type: Schema.Types.ObjectId,
      ref: 'BillingCustomer',
      required: true,
    },

    provider: {
      type: String,
      enum: ['razorpay', 'stripe'],
      required: true,
    },

    providerSubscriptionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    status: {
      type: String,
      enum: ['incomplete', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'expired'],
      default: 'incomplete',
      required: true,
    },

    billingInterval: {
      type: String,
      enum: ['monthly', 'yearly'],
      required: true,
    },

    priceInMinorUnits: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Subscription price must be an integer',
      },
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{3}$/, 'Currency must be a valid three-letter code'],
    },

    currentPeriodStart: {
      type: Date,
      required: true,
    },

    currentPeriodEnd: {
      type: Date,
      required: true,
    },

    trialEndsAt: {
      type: Date,
    },

    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },

    canceledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'subscriptions',
  },
);

// Provider subscription IDs must be unique per provider.
subscriptionSchema.index({ provider: 1, providerSubscriptionId: 1 }, { unique: true });

// Find subscription history for a tenant.
subscriptionSchema.index({
  tenantId: 1,
  createdAt: -1,
});

// Find subscriptions by status.
subscriptionSchema.index({
  status: 1,
  currentPeriodEnd: 1,
});

// Find subscriptions associated with a billing customer.
subscriptionSchema.index({
  billingCustomerId: 1,
});

export const getSubscriptionModel = (
  connection: Connection
): Model<ISubscription> => {
  return (
    connection.models.Subscription ||
    connection.model<ISubscription>('Subscription', subscriptionSchema)
  );
};
