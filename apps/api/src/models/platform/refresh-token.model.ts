import { Schema, type Document, type Model, type Types } from 'mongoose';
import { getPlatformConnection } from '@/infrastructure/database/platform-connection.js';

export interface RefreshTokenDocument extends Document {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const RefreshTokenSchema = new Schema<RefreshTokenDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
  },
  { timestamps: true, collection: 'refresh_tokens' },
);

export function getRefreshTokenModel(): Model<RefreshTokenDocument> {
  const conn = getPlatformConnection();
  return (
    (conn.models['RefreshToken'] as Model<RefreshTokenDocument> | undefined) ??
    conn.model<RefreshTokenDocument>('RefreshToken', RefreshTokenSchema)
  );
}
