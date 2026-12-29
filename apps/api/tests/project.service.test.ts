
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
  deleteProject,
} from '../src/modules/projects/services/project.service.js';

const userId = new Types.ObjectId().toString();
const projectId = new Types.ObjectId().toString();

const mockProject = {
  _id: projectId,
  name: 'TenantOS',
  code: 'TENANT-01',
  status: 'active',
  priority: 'high',
  createdBy: new Types.ObjectId(userId),
  isDeleted: false,
};

describe('Project Service Tests', () => {
  const Project = {
    create: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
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

  it('should return all active projects sorted by creation date', async () => {
    const projects = [mockProject];
    const lean = vi.fn().mockResolvedValue(projects);
    const sort = vi.fn().mockReturnValue({ lean });

    Project.find.mockReturnValue({ sort });

    const result = await getAllProjects(connection);

    expect(Project.find).toHaveBeenCalledWith({
      isDeleted: { $ne: true },
    });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(result).toEqual(projects);
  });

  it('should return a project by valid ID', async () => {
    const lean = vi.fn().mockResolvedValue(mockProject);
    Project.findOne.mockReturnValue({ lean });

    const result = await getProjectById(connection, projectId);

    expect(Project.findOne).toHaveBeenCalledWith({
      _id: projectId,
      isDeleted: { $ne: true },
    });
    expect(result).toEqual(mockProject);
  });

  it('should reject an invalid project ID', async () => {
    await expect(
      getProjectById(connection, 'invalid-project-id'),
    ).rejects.toMatchObject({
      message: 'Invalid project ID.',
      statusCode: 400,
    });

    expect(Project.findOne).not.toHaveBeenCalled();
  });

  it('should return 404 when project does not exist', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    Project.findOne.mockReturnValue({ lean });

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
    Project.findOneAndUpdate.mockReturnValue({ lean });

    const result = await updateProject(connection, projectId, {
      name: 'Updated TenantOS',
    });

    expect(Project.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: projectId,
        isDeleted: { $ne: true },
      },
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

    expect(Project.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('should return 404 when updating a missing project', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    Project.findOneAndUpdate.mockReturnValue({ lean });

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
    Project.findOneAndUpdate.mockReturnValue({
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

  it('should soft delete a project', async () => {
    const deletedProject = {
      ...mockProject,
      isDeleted: true,
      deletedAt: new Date(),
    };

    const lean = vi.fn().mockResolvedValue(deletedProject);
    Project.findOneAndUpdate.mockReturnValue({ lean });

    const result = await deleteProject(connection, projectId, 'soft');

    expect(Project.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: projectId,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          deletedAt: expect.any(Date),
        },
      },
      { new: true },
    );

    expect(result).toEqual(deletedProject);
  });

  it('should hard delete a project permanently', async () => {
    const lean = vi.fn().mockResolvedValue(mockProject);
    Project.findByIdAndDelete.mockReturnValue({ lean });

    const result = await deleteProject(connection, projectId, 'hard');

    expect(Project.findByIdAndDelete).toHaveBeenCalledWith(projectId);
    expect(result).toEqual(mockProject);
  });

  it('should reject an invalid project ID during delete', async () => {
    await expect(
      deleteProject(connection, 'invalid-project-id', 'soft'),
    ).rejects.toMatchObject({
      message: 'Invalid project ID.',
      statusCode: 400,
    });
  });

  it('should return 404 when deleting a missing project', async () => {
    const lean = vi.fn().mockResolvedValue(null);
    Project.findOneAndUpdate.mockReturnValue({ lean });

    await expect(
      deleteProject(connection, projectId, 'soft'),
    ).rejects.toMatchObject({
      message: 'Project not found.',
      statusCode: 404,
    });
  });
});
