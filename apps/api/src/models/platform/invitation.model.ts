import { Schema, type Document, type Model, type Types } from 'mongoose';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface InvitationDocument extends Document {
  tenantId: Types.ObjectId;
  email: string;
  roleName: string;
  tokenHash: string;
  invitedBy: Types.ObjectId;
  expiresAt: Date;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const InvitationSchema = new Schema<InvitationDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    roleName: { type: String, required: true, trim: true },
    tokenHash: { type: String, required: true, unique: true },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date },
  },
  { timestamps: true, collection: 'invitations' },
);

export function getInvitationModel(): Model<InvitationDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['Invitation'] as Model<InvitationDocument> | undefined) ??
    conn.model<InvitationDocument>('Invitation', InvitationSchema)
  );
}
