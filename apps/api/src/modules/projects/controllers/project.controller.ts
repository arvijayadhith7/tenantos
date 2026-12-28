import type { Request, Response, NextFunction } from 'express';

import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from '../services/project.service.js';

import type {
  CreateProjectInput,
  UpdateProjectInput,
} from '../services/project.service.js';

import { AppError } from '../../../utils/errors/app-error.js';

export const createProjectController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user || !req.tenantContext) {
      throw new AppError('Authentication and tenant context required.', 401);
    }

    const input = req.validatedData as CreateProjectInput;

    const project = await createProject(
      req.tenantContext.connection,
      req.user.userId,
      input,
    );

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: project,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getAllProjectsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.tenantContext) {
      throw new AppError('Tenant context required.', 400);
    }

    const projects = await getAllProjects(req.tenantContext.connection);

    res.status(200).json({
      success: true,
      message: 'Projects fetched successfully.',
      data: projects,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.tenantContext) {
      throw new AppError('Tenant context required.', 400);
    }

    const projectId = req.params.projectId;

    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID.', 400);
    }

    const project = await getProjectById(
      req.tenantContext.connection,
      projectId,
    );

    res.status(200).json({
      success: true,
      message: 'Project fetched successfully.',
      data: project,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProjectController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.tenantContext) {
      throw new AppError('Tenant context required.', 400);
    }

    const projectId = req.params.projectId;

    if (typeof projectId !== 'string') {
      throw new AppError('Invalid project ID.', 400);
    }

    const input = req.validatedData as UpdateProjectInput;

    const project = await updateProject(
      req.tenantContext.connection,
      projectId,
      input,
    );

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: project,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
