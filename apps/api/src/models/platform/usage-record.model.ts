import { Connection, Schema, Model, Types } from 'mongoose';

export type UsageMetric = 'api_requests' | 'storage' | 'active_users' | 'projects';

export type UsageUnit = 'requests' | 'mb' | 'users' | 'projects';

export type UsageSource = 'system' | 'provider' | 'manual';

export interface IUsageRecord {
  tenantId: Types.ObjectId;

  metric: UsageMetric;
  quantity: number;
  unit: UsageUnit;

  periodStart: Date;
  periodEnd: Date;

  source: UsageSource;

  metadata?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

const usageRecordSchema = new Schema<IUsageRecord>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },

    metric: {
      type: String,
      enum: ['api_requests', 'storage', 'active_users', 'projects'],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      enum: ['requests', 'mb', 'users', 'projects'],
      required: true,
    },

    periodStart: {
      type: Date,
      required: true,
    },

    periodEnd: {
      type: Date,
      required: true,
    },

    source: {
      type: String,
      enum: ['system', 'provider', 'manual'],
      default: 'system',
      required: true,
    },

    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
    collection: 'usage_records',
  },
);

// Prevent duplicate aggregate records for the same period.
usageRecordSchema.index(
  {
    tenantId: 1,
    metric: 1,
    periodStart: 1,
    periodEnd: 1,
  },
  {
    unique: true,
  },
);

// Useful for tenant usage reports.
usageRecordSchema.index({
  tenantId: 1,
  periodStart: -1,
});

// Useful for billing-period processing.
usageRecordSchema.index({
  periodEnd: 1,
});

export const getUsageRecordModel = (
  connection: Connection
): Model<IUsageRecord> => {
  return (
    connection.models.UsageRecord ||
    connection.model<IUsageRecord>('UsageRecord', usageRecordSchema)
  );
};
