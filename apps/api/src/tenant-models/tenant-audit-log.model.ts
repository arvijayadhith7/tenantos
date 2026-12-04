import { Schema, type Document, type Types } from 'mongoose';
import type { AuditOutcome } from '@tenantos/shared-types';

export interface TenantAuditLogDocument extends Document {
  actorUserId: Types.ObjectId;
  action: string;
  resource: string;
  resourceId?: string;
  outcome: AuditOutcome;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export const TenantAuditLogSchema = new Schema<TenantAuditLogDocument>(
  {
    actorUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true },
    resourceId: { type: String },
    outcome: { type: String, enum: ['success', 'failure', 'denied'], required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'tenant_audit_logs' },
);
