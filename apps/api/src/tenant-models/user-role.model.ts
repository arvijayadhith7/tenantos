import { Schema, type Document, type Types } from 'mongoose';

export interface UserRoleDocument extends Document {
  userId: Types.ObjectId;
  roleId: Types.ObjectId;
  assignedBy?: Types.ObjectId;
  createdAt: Date;
}

export const UserRoleSchema = new Schema<UserRoleDocument>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    assignedBy: { type: Schema.Types.ObjectId },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'user_roles' },
);

UserRoleSchema.index({ userId: 1, roleId: 1 }, { unique: true });
