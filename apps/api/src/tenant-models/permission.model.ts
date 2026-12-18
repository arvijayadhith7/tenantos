import { Connection, Schema, Model } from 'mongoose';

export interface IPermission {
  name: string;
  code: string;
  description?: string;

  module: string;
  action: string;

  isSystem: boolean;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const permissionSchema = new Schema<IPermission>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]+:[a-z0-9_]+$/, 'Permission code must follow module:action format'],
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 250,
    },

    module: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]+$/, 'Invalid permission module'],
      maxlength: 50,
    },

    action: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]+$/, 'Invalid permission action'],
      maxlength: 50,
    },

    isSystem: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'permissions',
  },
);

// Permission codes must be unique within a tenant database.
permissionSchema.index({ code: 1 }, { unique: true });

// Useful for finding permissions by module.
permissionSchema.index({
  module: 1,
  isActive: 1,
});

// Useful for filtering system permissions.
permissionSchema.index({
  isSystem: 1,
});

export const getPermissionModel = (
  connection: Connection
): Model<IPermission> => {
  return (
    connection.models.Permission || connection.model<IPermission>('Permission', permissionSchema)
  );
};
