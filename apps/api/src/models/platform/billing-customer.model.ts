import { Connection, Schema, Model, Types } from 'mongoose';

export type PaymentProvider = 'razorpay' | 'stripe';

export interface IBillingCustomer {
  tenantId: Types.ObjectId;

  provider: PaymentProvider;
  providerCustomerId: string;

  email?: string;
  name?: string;

  createdAt: Date;
  updatedAt: Date;
}

const billingCustomerSchema = new Schema<IBillingCustomer>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    provider: {
      type: String,
      enum: ['razorpay', 'stripe'],
      required: true,
    },

    providerCustomerId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid billing email address'],
    },

    name: {
      type: String,
      trim: true,
      maxlength: 150,
    },
  },
  {
    timestamps: true,
    collection: 'billing_customers',
  },
);

// One billing customer per tenant per provider.
billingCustomerSchema.index({ tenantId: 1, provider: 1 }, { unique: true });

// A provider customer ID must be unique within its provider.
billingCustomerSchema.index({ provider: 1, providerCustomerId: 1 }, { unique: true });

export const getBillingCustomerModel = (
  connection: Connection
): Model<IBillingCustomer> => {
  return (
    connection.models.BillingCustomer ||
    connection.model<IBillingCustomer>('BillingCustomer', billingCustomerSchema)
  );
};
