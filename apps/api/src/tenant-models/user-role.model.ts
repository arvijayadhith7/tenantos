import { Connection, Schema, Model, Types } from 'mongoose';

export interface IUserRole {
  userId: Types.ObjectId;
  roleId: Types.ObjectId;
  assignedBy?: Types.ObjectId;
  assignedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userRoleSchema = new Schema<IUserRole>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    roleId: {
      type: Schema.Types.ObjectId,
      ref: 'Role',
      required: true,
    },

    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    assignedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'user_roles',
  },
);

// A user can have the same role only once.
userRoleSchema.index(
  {
    userId: 1,
    roleId: 1,
  },
  {
    unique: true,
  },
);

// Find all roles assigned to a user.
userRoleSchema.index({
  userId: 1,
});

// Find all users assigned to a role.
userRoleSchema.index({
  roleId: 1,
});

export const getUserRoleModel = (
  connection: Connection
): Model<IUserRole> => {
  return connection.models.UserRole || connection.model<IUserRole>('UserRole', userRoleSchema);
};
