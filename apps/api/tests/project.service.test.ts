
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Types } from 'mongoose';

const mocks = vi.hoisted(() => ({
  getProjectModel: vi.fn(),
}));

vi.mock('../src/tenant-models/project.model.js', () => ({
  getProjectModel: mocks.getProjectModel,
}));

import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from '../src/modules/projects/services/project.service.js';

import { AppError } from '../src/utils/errors/app-error.js';

const userId = new Types.ObjectId().toString();
const projectId = new Types.ObjectId().toString();

const mockProject = {
  _id: projectId,
  name: 'TenantOS',
  code: 'TENANT-01',
  status: 'active',
  priority: 'high',
  createdBy: new Types.ObjectId(userId),
};

describe('Project Service Tests', () => {
  const Project = {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  };

  const connection = {} as never;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getProjectModel.mockReturnValue(Project);
  });

  it('should create a project with authenticated user ID', async () => {
    Project.create.mockResolvedValue(mockProject);

    const result = await createProject(connection, userId, {
      name: 'TenantOS',
      code: 'TENANT-01',
    });

    expect(Project.create).toHaveBeenCalledWith({
      name: 'TenantOS',
      code: 'TENANT-01',
      createdBy: new Types.ObjectId(userId),
    });

    expect(result).toEqual(mockProject);
  });

  it('should reject an invalid authenticated user ID', async () => {
    await expect(
      createProject(connection, 'invalid-user-id', {
        name: 'TenantOS',
        code: 'TENANT-01',
      }),
    ).rejects.toMatchObject({
      message: 'Invalid authenticated user.',
      statusCode: 401,
    });

    expect(mocks.getProjectModel).not.toHaveBeenCalled();
  });

  it('should return 409 when project code already exists', async () => {
    Project.create.mockRejectedValue({ code: 11000 });

    await expect(
      createProject(connection, userId, {
        name: 'TenantOS',
        code: 'TENANT-01',
      }),
    ).rejects.toMatchObject({
      message: 'Project code already exists in this tenant.',
      statusCode: 409,
    });
  });

  it('should return all projects sorted by creation date', async () => {
    const projects = [mockProject];
    const lean = vi.fn().mockResolvedValue(projects);
    const sort = vi.fn().mockReturnValue({ lean });

    Project.find.mockReturnValue({ sort });

    const result = await getAllProjects(connection);

    expect(Project.find).toHaveBeenCalledWith();
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(result).toEqual(projects);
  });

  it('should return a project by valid ID', async () => {
    const lean = vi.fn().mockResolvedValue(mockProject);
    Project.findById.mockReturnValue({ lean });

    const result = await getProjectById(connection, projectId);

    expect(Project.findById).toHaveBeenCalledWith(projectId);
    expect(result).toEqual(mockProject);
  });

  it('should reject an invalid project ID', async () => {
    await expect(
      getProjectById(connection, 'invalid-project-id'),
    ).rejects.toMatchObject({
      message: 'Invalid project ID.',
      statusCode: 400,
    });

    expect(Project.findById).not.toHaveBeenCalled();
  });

  it('should return 404 when project does not exist', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    Project.findById.mockReturnValue({ lean });

    await expect(
      getProjectById(connection, projectId),
    ).rejects.toMatchObject({
      message: 'Project not found.',
      statusCode: 404,
    });
  });

  it('should update an existing project', async () => {
    const updatedProject = {
      ...mockProject,
      name: 'Updated TenantOS',
    };

    const lean = vi.fn().mockResolvedValue(updatedProject);
    Project.findByIdAndUpdate.mockReturnValue({ lean });

    const result = await updateProject(connection, projectId, {
      name: 'Updated TenantOS',
    });

    expect(Project.findByIdAndUpdate).toHaveBeenCalledWith(
      projectId,
      { $set: { name: 'Updated TenantOS' } },
      { new: true, runValidators: true },
    );

    expect(result).toEqual(updatedProject);
  });

  it('should reject an invalid project ID during update', async () => {
    await expect(
      updateProject(connection, 'invalid-project-id', {
        name: 'Updated TenantOS',
      }),
    ).rejects.toMatchObject({
      message: 'Invalid project ID.',
      statusCode: 400,
    });

    expect(Project.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('should return 404 when updating a missing project', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    Project.findByIdAndUpdate.mockReturnValue({ lean });

    await expect(
      updateProject(connection, projectId, {
        name: 'Updated TenantOS',
      }),
    ).rejects.toMatchObject({
      message: 'Project not found.',
      statusCode: 404,
    });
  });

  it('should return 409 when updated project code already exists', async () => {
    Project.findByIdAndUpdate.mockReturnValue({
    lean: vi.fn().mockRejectedValue({ code: 11000 }),
  });

    await expect(
      updateProject(connection, projectId, {
        code: 'DUPLICATE',
      }),
    ).rejects.toMatchObject({
      message: 'Project code already exists in this tenant.',
      statusCode: 409,
    });
  });
});

