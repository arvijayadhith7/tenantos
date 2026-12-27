import { Connection, Schema, Model, Types } from 'mongoose';

export interface IRole {
  name: string;
  code: string;
  description?: string;

  isSystem: boolean;
  isDefault: boolean;
  isActive: boolean;

  createdBy?: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    code: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:_[a-z0-9]+)*$/, 'Please enter a valid role code'],
      minlength: 2,
      maxlength: 50,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 250,
    },

    isSystem: {
      type: Boolean,
      default: false,
    },

    isDefault: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    collection: 'roles',
  },
);

// Role codes must be unique within this tenant database.
roleSchema.index({ code: 1 }, { unique: true });

// Useful for finding active roles.
roleSchema.index({
  isActive: 1,
});

// Only one default role per tenant.
roleSchema.index(
  { isDefault: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isDefault: true,
    },
  },
);

export const getRoleModel = (
  connection: Connection
): Model<IRole> => {
  return connection.models.Role || connection.model<IRole>('Role', roleSchema);
};
