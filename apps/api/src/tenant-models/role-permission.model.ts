import { Schema, type Document, type Types } from 'mongoose';

export interface RolePermissionDocument extends Document {
  roleId: Types.ObjectId;
  permissionId: Types.ObjectId;
  createdAt: Date;
}

export const RolePermissionSchema = new Schema<RolePermissionDocument>(
  {
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    permissionId: { type: Schema.Types.ObjectId, ref: 'Permission', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'role_permissions' },
);

RolePermissionSchema.index({ roleId: 1, permissionId: 1 }, { unique: true });
