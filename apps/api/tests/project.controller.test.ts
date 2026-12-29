
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createProject: vi.fn(),
  getAllProjects: vi.fn(),
  getProjectById: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

vi.mock('../src/modules/projects/services/project.service.js', () => ({
  createProject: mocks.createProject,
  getAllProjects: mocks.getAllProjects,
  getProjectById: mocks.getProjectById,
  updateProject: mocks.updateProject,
  deleteProject: mocks.deleteProject,
}));

import {
  createProjectController,
  getAllProjectsController,
  getProjectByIdController,
  updateProjectController,
  deleteProjectController,
} from '../src/modules/projects/controllers/project.controller.js';

import type { Request, Response, NextFunction } from 'express';

const projectId = '507f1f77bcf86cd799439011';
const userId = '507f1f77bcf86cd799439012';

const project = {
  _id: projectId,
  name: 'TenantOS',
  code: 'TENANT-01',
  status: 'active',
  priority: 'high',
};

const connection = {} as never;

const createMockResponse = () => {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };

  return res as unknown as Response;
};

const createMockRequest = (overrides: Record<string, unknown> = {}) => {
  return {
    user: { userId, email: 'test@example.com' },
    tenantContext: {
      tenantId: 'tenant-01',
      databaseName: 'tenant_01',
      connection,
    },
    params: {},
    query: {},
    validatedData: {},
    ...overrides,
  } as unknown as Request;
};

describe('Project Controller Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create a project and return 201', async () => {
    mocks.createProject.mockResolvedValue(project);

    const req = createMockRequest({
      validatedData: {
        name: 'TenantOS',
        code: 'TENANT-01',
      },
    });

    const res = createMockResponse();
    const next = vi.fn() as unknown as NextFunction;

    await createProjectController(req, res, next);

    expect(mocks.createProject).toHaveBeenCalledWith(
      connection,
      userId,
      {
        name: 'TenantOS',
        code: 'TENANT-01',
      },
    );

    expect(res.status).toHaveBeenCalledWith(201);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Project created successfully.',
      data: project,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward error when authentication is missing', async () => {
    const req = createMockRequest({ user: undefined });
    const res = createMockResponse();
    const next = vi.fn();

    await createProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Authentication and tenant context required.',
      }),
    );
    expect(mocks.createProject).not.toHaveBeenCalled();
  });

  it('should return all projects with 200', async () => {
    mocks.getAllProjects.mockResolvedValue([project]);

    const req = createMockRequest();
    const res = createMockResponse();
    const next = vi.fn();

    await getAllProjectsController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(mocks.getAllProjects).toHaveBeenCalledWith(connection);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Projects fetched successfully.',
      data: [project],
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward error when tenant context is missing for get all', async () => {
    const req = createMockRequest({ tenantContext: undefined });
    const res = createMockResponse();
    const next = vi.fn();

    await getAllProjectsController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Tenant context required.',
      }),
    );
    expect(mocks.getAllProjects).not.toHaveBeenCalled();
  });

  it('should return a project by ID with 200', async () => {
    mocks.getProjectById.mockResolvedValue(project);

    const req = createMockRequest({
      params: { projectId },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await getProjectByIdController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(mocks.getProjectById).toHaveBeenCalledWith(
      connection,
      projectId,
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Project fetched successfully.',
      data: project,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward service error when project is not found', async () => {
    const error = new Error('Project not found.');
    mocks.getProjectById.mockRejectedValue(error);

    const req = createMockRequest({
      params: { projectId },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await getProjectByIdController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should update a project and return 200', async () => {
    const updatedProject = {
      ...project,
      name: 'Updated TenantOS',
    };

    mocks.updateProject.mockResolvedValue(updatedProject);

    const req = createMockRequest({
      params: { projectId },
      validatedData: {
        name: 'Updated TenantOS',
      },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await updateProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(mocks.updateProject).toHaveBeenCalledWith(
      connection,
      projectId,
      { name: 'Updated TenantOS' },
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Project updated successfully.',
      data: updatedProject,
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward error when tenant context is missing for update', async () => {
    const req = createMockRequest({ tenantContext: undefined });
    const res = createMockResponse();
    const next = vi.fn();

    await updateProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Tenant context required.',
      }),
    );
    expect(mocks.updateProject).not.toHaveBeenCalled();
  });

  it('should soft delete a project and return 200', async () => {
    mocks.deleteProject.mockResolvedValue({
      ...project,
      isDeleted: true,
    });

    const req = createMockRequest({
      params: { projectId },
      query: { mode: 'soft' },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await deleteProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(mocks.deleteProject).toHaveBeenCalledWith(
      connection,
      projectId,
      'soft',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Project soft deleted successfully.',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should hard delete a project and return 200', async () => {
    mocks.deleteProject.mockResolvedValue(project);

    const req = createMockRequest({
      params: { projectId },
      query: { mode: 'hard' },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await deleteProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(mocks.deleteProject).toHaveBeenCalledWith(
      connection,
      projectId,
      'hard',
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(vi.mocked(res.json).mock.calls[0][0]).toMatchObject({
      success: true,
      message: 'Project permanently deleted successfully.',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward error when delete mode is invalid', async () => {
    const req = createMockRequest({
      params: { projectId },
      query: { mode: 'invalid' },
    });

    const res = createMockResponse();
    const next = vi.fn();

    await deleteProjectController(
      req,
      res,
      next as unknown as NextFunction,
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Please provide a valid delete mode: soft or hard.',
      }),
    );

    expect(mocks.deleteProject).not.toHaveBeenCalled();
  });
});
