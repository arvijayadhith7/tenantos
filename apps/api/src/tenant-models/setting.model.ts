import { Connection, Schema, Model } from 'mongoose';

export interface ISetting {
  category: string;
  key: string;
  value: unknown;

  description?: string;

  isSystem: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    category: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]+$/, 'Invalid setting category'],
      maxlength: 50,
    },

    key: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]+$/, 'Invalid setting key'],
      maxlength: 100,
    },

    value: {
      type: Schema.Types.Mixed,
      required: true,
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
  },
  {
    timestamps: true,
    collection: 'settings',
  },
);

// Each setting key must be unique within its category.
settingSchema.index(
  {
    category: 1,
    key: 1,
  },
  {
    unique: true,
  },
);

// Find settings by category.
settingSchema.index({ category: 1 });

export const getSettingModel = (connection: Connection): Model<ISetting> => {
  return connection.models.Setting || connection.model<ISetting>('Setting', settingSchema);
};
