
import { Connection, Schema, Model, Types } from 'mongoose';

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';

export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface IProject {
  name: string;
  code: string;
  description?: string;

  status: ProjectStatus;
  priority: ProjectPriority;

  startDate?: Date;
  dueDate?: Date;

  createdBy: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;

  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Date | null;
}

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, 'Please enter a valid project code'],
      minlength: 2,
      maxlength: 30,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ['planning', 'active', 'on_hold', 'completed', 'cancelled'],
      default: 'planning',
      required: true,
    },

    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      required: true,
    },

    startDate: {
      type: Date,
    },

    dueDate: {
      type: Date,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  },
);

// Project code must be unique within this tenant.
projectSchema.index({ code: 1 }, { unique: true });

// Useful for filtering projects by status.
projectSchema.index({ status: 1 });

// Useful for filtering projects by priority.
projectSchema.index({ priority: 1 });

// Find projects created by a particular user.
projectSchema.index({ createdBy: 1 });

// Useful for sorting projects by creation date.
projectSchema.index({ createdAt: -1 });

// Useful for filtering deleted projects.
projectSchema.index({ isDeleted: 1 });

export const getProjectModel = (connection: Connection): Model<IProject> => {
  return connection.models.Project || connection.model<IProject>('Project', projectSchema);
};
