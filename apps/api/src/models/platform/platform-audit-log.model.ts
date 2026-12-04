import { Schema, type Document, type Model, type Types } from 'mongoose';
import type { AuditOutcome } from '@tenantos/shared-types';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface PlatformAuditLogDocument extends Document {
  actorId?: Types.ObjectId;
  tenantId?: Types.ObjectId;
  action: string;
  outcome: AuditOutcome;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export const PlatformAuditLogSchema = new Schema<PlatformAuditLogDocument>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'PlatformUser' },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant' },
    action: { type: String, required: true, index: true },
    outcome: { type: String, enum: ['success', 'failure', 'denied'], required: true },
    ipAddress: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'platform_audit_logs' },
);

export function getPlatformAuditLogModel(): Model<PlatformAuditLogDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['PlatformAuditLog'] as Model<PlatformAuditLogDocument> | undefined) ??
    conn.model<PlatformAuditLogDocument>('PlatformAuditLog', PlatformAuditLogSchema)
  );
}
