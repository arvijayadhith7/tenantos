
import { Types } from 'mongoose';

import { getProjectModel } from '../../../tenant-models/project.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

import type { IProject } from '../../../tenant-models/project.model.js';

export interface CreateProjectInput {
  name: string;
  code: string;
  description?: string;
  status?: IProject['status'];
  priority?: IProject['priority'];
  startDate?: Date;
  dueDate?: Date;
}

export type UpdateProjectInput = Partial<CreateProjectInput>;

export type ProjectDeleteMode = 'soft' | 'hard';

export const createProject = async (
  connection: Parameters<typeof getProjectModel>[0],
  userId: string,
  projectData: CreateProjectInput,
) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  const Project = getProjectModel(connection);

  try {
    return await Project.create({
      ...projectData,
      createdBy: new Types.ObjectId(userId),
    });
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      throw new AppError('Project code already exists in this tenant.', 409);
    }

    throw error;
  }
};

export const getAllProjects = async (
  connection: Parameters<typeof getProjectModel>[0],
) => {
  const Project = getProjectModel(connection);

  return Project.find({ isDeleted: { $ne: true } })
    .sort({ createdAt: -1 })
    .lean();
};

export const getProjectById = async (
  connection: Parameters<typeof getProjectModel>[0],
  projectId: string,
) => {
  if (!Types.ObjectId.isValid(projectId)) {
    throw new AppError('Invalid project ID.', 400);
  }

  const Project = getProjectModel(connection);

  const project = await Project.findOne({
    _id: projectId,
    isDeleted: { $ne: true },
  }).lean();

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  return project;
};

export const updateProject = async (
  connection: Parameters<typeof getProjectModel>[0],
  projectId: string,
  updateData: UpdateProjectInput,
) => {
  if (!Types.ObjectId.isValid(projectId)) {
    throw new AppError('Invalid project ID.', 400);
  }

  const Project = getProjectModel(connection);

  try {
    const project = await Project.findOneAndUpdate(
      {
        _id: projectId,
        isDeleted: { $ne: true },
      },
      { $set: updateData },
      { new: true, runValidators: true },
    ).lean();

    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    return project;
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      throw new AppError('Project code already exists in this tenant.', 409);
    }

    throw error;
  }
};

// Soft Delete and Hard Delete
export const deleteProject = async (
  connection: Parameters<typeof getProjectModel>[0],
  projectId: string,
  mode: ProjectDeleteMode,
) => {
  if (!Types.ObjectId.isValid(projectId)) {
    throw new AppError('Invalid project ID.', 400);
  }

  if (mode !== 'soft' && mode !== 'hard') {
    throw new AppError('Invalid delete mode. Use soft or hard.', 400);
  }

  const Project = getProjectModel(connection);

  if (mode === 'soft') {
    const project = await Project.findOneAndUpdate(
      {
        _id: projectId,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      },
      { new: true },
    ).lean();

    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    return project;
  }

  const project = await Project.findByIdAndDelete(projectId).lean();

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  return project;
};
