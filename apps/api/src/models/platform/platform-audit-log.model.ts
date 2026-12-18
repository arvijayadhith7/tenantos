import { Connection, Schema, Model, Types } from 'mongoose';

export type PlatformAuditCategory =
  | 'authentication'
  | 'user'
  | 'tenant'
  | 'membership'
  | 'domain'
  | 'billing'
  | 'security'
  | 'system';

export interface IPlatformAuditLog {
  actorUserId?: Types.ObjectId;
  tenantId?: Types.ObjectId;

  action: string;
  category: PlatformAuditCategory;

  targetType?: string;
  targetId?: string;

  description?: string;
  metadata?: Record<string, unknown>;

  ipAddress?: string;
  userAgent?: string;

  createdAt: Date;
}

const platformAuditLogSchema = new Schema<IPlatformAuditLog>(
  {
    actorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
    },

    action: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    category: {
      type: String,
      enum: [
        'authentication',
        'user',
        'tenant',
        'membership',
        'domain',
        'billing',
        'security',
        'system',
      ],
      required: true,
    },

    targetType: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    targetId: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    metadata: {
      type: Schema.Types.Mixed,
    },

    ipAddress: {
      type: String,
      trim: true,
      maxlength: 45,
    },

    userAgent: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    collection: 'platform_audit_logs',
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  },
);

// Find events performed by a particular user.
platformAuditLogSchema.index({
  actorUserId: 1,
  createdAt: -1,
});

// Find platform events related to a tenant.
platformAuditLogSchema.index({
  tenantId: 1,
  createdAt: -1,
});

// Filter events by category and time.
platformAuditLogSchema.index({
  category: 1,
  createdAt: -1,
});

export const getPlatformAuditLogModel = (
  connection: Connection
): Model<IPlatformAuditLog> => {
  return (
    connection.models.PlatformAuditLog ||
    connection.model<IPlatformAuditLog>('PlatformAuditLog', platformAuditLogSchema)
  );
};
