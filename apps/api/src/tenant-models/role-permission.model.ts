import { Connection, Schema, Model, Types } from 'mongoose';

export interface IRolePermission {
  roleId: Types.ObjectId;
  permissionId: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const rolePermissionSchema = new Schema<IRolePermission>(
  {
    roleId: {
      type: Schema.Types.ObjectId,
      ref: 'Role',
      required: true,
    },

    permissionId: {
      type: Schema.Types.ObjectId,
      ref: 'Permission',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'role_permissions',
  },
);

// Prevent assigning the same permission twice to a role.
rolePermissionSchema.index(
  {
    roleId: 1,
    permissionId: 1,
  },
  {
    unique: true,
  },
);

// Find all permissions assigned to a role.
rolePermissionSchema.index({
  roleId: 1,
});

// Find all roles containing a permission.
rolePermissionSchema.index({
  permissionId: 1,
});

export const getRolePermissionModel = (
  connection: Connection
): Model<IRolePermission> => {
  return (
    connection.models.RolePermission ||
    connection.model<IRolePermission>('RolePermission', rolePermissionSchema)
  );
};
