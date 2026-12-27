import { Connection, Schema, Model, Types } from 'mongoose';

export type AuditAction =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'login'
  | 'logout'
  | 'invite'
  | 'assign'
  | 'revoke';

export interface ITenantAuditLog {
  actorUserId?: Types.ObjectId;

  action: AuditAction;

  resourceType: string;
  resourceId?: Types.ObjectId;

  description?: string;
  metadata?: Record<string, unknown>;

  ipAddress?: string;
  userAgent?: string;

  createdAt: Date;
}

const tenantAuditLogSchema = new Schema<ITenantAuditLog>(
  {
    actorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    action: {
      type: String,
      enum: ['create', 'read', 'update', 'delete', 'login', 'logout', 'invite', 'assign', 'revoke'],
      required: true,
    },

    resourceType: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 80,
    },

    resourceId: {
      type: Schema.Types.ObjectId,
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
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
    collection: 'tenant_audit_logs',
  },
);

// Find audit logs for a particular user.
tenantAuditLogSchema.index({
  actorUserId: 1,
  createdAt: -1,
});

// Find activities by resource.
tenantAuditLogSchema.index({
  resourceType: 1,
  resourceId: 1,
  createdAt: -1,
});

// Find activities by action.
tenantAuditLogSchema.index({
  action: 1,
  createdAt: -1,
});

// Latest activities first.
tenantAuditLogSchema.index({
  createdAt: -1,
});

export const getTenantAuditLogModel = (
  connection: Connection
): Model<ITenantAuditLog> => {
  return (
    connection.models.TenantAuditLog ||
    connection.model<ITenantAuditLog>('TenantAuditLog', tenantAuditLogSchema)
  );
};
