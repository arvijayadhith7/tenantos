
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  connection: {},
  createProject: vi.fn(),
  getAllProjects: vi.fn(),
  getProjectById: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

vi.mock('../src/middleware/auth.middleware.js', () => ({
  authenticate: (req: any, _res: any, next: any) => {
    req.user = {
      userId: '507f1f77bcf86cd799439012',
      email: 'test@example.com',
    };
    next();
  },
}));

vi.mock('../src/middleware/tenant-context.middleware.js', () => ({
  resolveTenantContext: (req: any, _res: any, next: any) => {
    req.tenantContext = {
      tenantId: '507f1f77bcf86cd799439013',
      databaseName: 'tenantos_t_test',
      connection: mocks.connection,
    };
    next();
  },
}));

vi.mock('../src/modules/projects/services/project.service.js', () => ({
  createProject: mocks.createProject,
  getAllProjects: mocks.getAllProjects,
  getProjectById: mocks.getProjectById,
  updateProject: mocks.updateProject,
  deleteProject: mocks.deleteProject,
}));

import app from '../src/app.js';

const project = {
  _id: '507f1f77bcf86cd799439014',
  name: 'Test Project',
  code: 'TEST-01',
  status: 'planning',
  priority: 'medium',
  createdBy: '507f1f77bcf86cd799439012',
};

const projectId = '507f1f77bcf86cd799439014';
const tenantId = '507f1f77bcf86cd799439013';

describe('Project Routes Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/v1/projects should return all projects', async () => {
    mocks.getAllProjects.mockResolvedValue([project]);

    const response = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(1);
    expect(mocks.getAllProjects).toHaveBeenCalledWith(mocks.connection);
  });

  it('POST /api/v1/projects should create a project', async () => {
    mocks.createProject.mockResolvedValue(project);

    const response = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId)
      .send({
        name: 'Test Project',
        code: 'test-01',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(mocks.createProject).toHaveBeenCalledWith(
      mocks.connection,
      '507f1f77bcf86cd799439012',
      { name: 'Test Project', code: 'TEST-01' },
    );
  });

  it('POST /api/v1/projects should reject invalid project data', async () => {
    const response = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId)
      .send({
        name: 'A',
        code: 'bad code',
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mocks.createProject).not.toHaveBeenCalled();
  });

  it('GET /api/v1/projects/:projectId should return a project', async () => {
    mocks.getProjectById.mockResolvedValue(project);

    const response = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId);

    expect(response.status).toBe(200);
    expect(response.body.data.code).toBe('TEST-01');
    expect(mocks.getProjectById).toHaveBeenCalledWith(
      mocks.connection,
      projectId,
    );
  });

  it('PATCH /api/v1/projects/:projectId should update a project', async () => {
    const updatedProject = { ...project, status: 'active' };
    mocks.updateProject.mockResolvedValue(updatedProject);

    const response = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId)
      .send({ status: 'active' });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('active');
    expect(mocks.updateProject).toHaveBeenCalledWith(
      mocks.connection,
      projectId,
      { status: 'active' },
    );
  });

  it('DELETE /api/v1/projects/:projectId?mode=soft should soft delete a project', async () => {
    mocks.deleteProject.mockResolvedValue({
      ...project,
      isDeleted: true,
    });

    const response = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .query({ mode: 'soft' })
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Project soft deleted successfully.');
    expect(mocks.deleteProject).toHaveBeenCalledWith(
      mocks.connection,
      projectId,
      'soft',
    );
  });

  it('DELETE /api/v1/projects/:projectId?mode=hard should hard delete a project', async () => {
    mocks.deleteProject.mockResolvedValue(project);

    const response = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .query({ mode: 'hard' })
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      'Project permanently deleted successfully.',
    );
    expect(mocks.deleteProject).toHaveBeenCalledWith(
      mocks.connection,
      projectId,
      'hard',
    );
  });

  it('DELETE /api/v1/projects/:projectId should reject invalid delete mode', async () => {
    const response = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .query({ mode: 'invalid' })
      .set('Authorization', 'Bearer test-token')
      .set('X-Tenant-Id', tenantId);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(mocks.deleteProject).not.toHaveBeenCalled();
  });
});
