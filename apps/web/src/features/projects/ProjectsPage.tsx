import { useMemo, useState, type FormEvent } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import type { ProjectItem, ProjectStatus, RoleName, Workspace } from "../../types";
import { projectSchema } from "../../validations/schemas";

interface ProjectsPageProps {
  activeWorkspace: Workspace;
  projects: ProjectItem[];
  currentUserRole: RoleName;
  ownerName: string;
  onCreateProject: (project: ProjectItem) => void;
  onUpdateProject: (project: ProjectItem) => void;
  onDeleteProject: (projectId: string) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

const PAGE_SIZE = 4;

export function ProjectsPage({
  activeWorkspace,
  projects,
  currentUserRole,
  ownerName,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onNotify,
}: ProjectsPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"updated" | "name" | "progress">("updated");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ProjectItem | null>(null);
  const [detailItem, setDetailItem] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const [name, setName] = useState("");
  const [keyCode, setKeyCode] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("Active");
  const [progressPct, setProgressPct] = useState(25);
  const [error, setError] = useState("");

  const canDelete = currentUserRole === "Owner" || currentUserRole === "Admin";

  const scopedProjects = useMemo(() => {
    const filtered = projects
      .filter((p) => p.workspaceId === activeWorkspace.id)
      .filter((p) => {
        const matchStatus = statusFilter === "All" || p.status === statusFilter;
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.key.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        return matchStatus && matchSearch;
      });
    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "progress") return b.progressPct - a.progressPct;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [projects, activeWorkspace.id, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(scopedProjects.length / PAGE_SIZE));
  const pagedProjects = scopedProjects.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openCreate() {
    setEditItem(null);
    setName("");
    setKeyCode("");
    setDescription("");
    setStatus("Active");
    setProgressPct(20);
    setError("");
    setFormOpen(true);
  }

  function openEdit(item: ProjectItem) {
    setEditItem(item);
    setName(item.name);
    setKeyCode(item.key);
    setDescription(item.description);
    setStatus(item.status);
    setProgressPct(item.progressPct);
    setError("");
    setFormOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const parsed = projectSchema.safeParse({
      name,
      key: keyCode.toUpperCase(),
      description,
      status,
      progressPct,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid project data");
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    if (editItem) {
      onUpdateProject({ ...editItem, ...parsed.data, updatedAt: today });
      onNotify("success", "Project updated", `${parsed.data.name} saved.`);
    } else {
      onCreateProject({
        id: `prj_${Date.now()}`,
        workspaceId: activeWorkspace.id,
        ...parsed.data,
        ownerName,
        updatedAt: today,
      });
      onNotify("success", "Project created", `${parsed.data.name} added to ${activeWorkspace.name}.`);
    }
    setFormOpen(false);
  }

  return (
    <div>
      <div className="greeting-row">
        <div>
          <h1 className="greeting-title">Project Management</h1>
          <p className="greeting-sub">
            Workspace-scoped projects for <strong>{activeWorkspace.name}</strong>
          </p>
        </div>
        <button type="button" className="btn-dark-pill" onClick={openCreate}>
          + New Project
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Projects ({scopedProjects.length})</h2>
          <div className="table-controls">
            <input
              className="search-input"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by project status"
            >
              <option value="All">Status: All</option>
              <option value="Active">Active</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
            <select
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "updated" | "name" | "progress")}
              aria-label="Sort projects"
            >
              <option value="updated">Sort: Recently Updated</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="progress">Sort: Progress</option>
            </select>
          </div>
        </div>

        {pagedProjects.length === 0 ? (
          <EmptyState
            title="No matching projects"
            description="Create a new project or adjust your search/status filter."
            actionLabel="+ Create Project"
            onAction={openCreate}
          />
        ) : (
          <>
            <div className="table-scroll">
              <table className="activity-table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Project Name</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedProjects.map((prj) => (
                  <tr key={prj.id}>
                    <td style={{ fontWeight: 700 }}>{prj.key}</td>
                    <td>
                      <span
                        style={{ fontWeight: 600, cursor: "pointer", color: "var(--accent-coral)" }}
                        onClick={() => setDetailItem(prj)}
                      >
                        {prj.name}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{prj.ownerName}</td>
                    <td>{prj.status}</td>
                    <td>{prj.progressPct}%</td>
                    <td style={{ color: "var(--text-secondary)" }}>{prj.updatedAt}</td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn-light-pill"
                          style={{ padding: "5px 10px", fontSize: "12px" }}
                          onClick={() => openEdit(prj)}
                        >
                          Edit
                        </button>
                        {canDelete ? (
                          <button
                            type="button"
                            className="btn-danger-pill"
                            onClick={() => setDeleteTarget(prj)}
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        title={editItem ? "Edit Project" : "Create Project"}
        onClose={() => setFormOpen(false)}
      >
        {error ? <div className="auth-error">{error}</div> : null}
        <form onSubmit={handleSave}>
          <div className="grid-2">
            <div className="field">
              <label>Project Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="API Gateway" />
            </div>
            <div className="field">
              <label>Project Key</label>
              <input value={keyCode} onChange={(e) => setKeyCode(e.target.value.toUpperCase())} placeholder="CORE" />
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the project scope..."
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                <option value="Active">Active</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div className="field">
              <label>Progress (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={progressPct}
                onChange={(e) => setProgressPct(Number(e.target.value))}
              />
            </div>
          </div>
          <button type="submit" className="auth-submit">
            {editItem ? "Save Changes" : "Create Project"}
          </button>
        </form>
      </Modal>

      {/* Project Details Modal */}
      <Modal
        open={Boolean(detailItem)}
        title={detailItem?.name ?? "Project Details"}
        subtitle={detailItem ? `${detailItem.key} · ${detailItem.status}` : undefined}
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
            <p style={{ margin: 0 }}>{detailItem.description}</p>
            <div>
              <strong>Owner:</strong> {detailItem.ownerName}
            </div>
            <div>
              <strong>Completion:</strong> {detailItem.progressPct}%
            </div>
            <div>
              <strong>Last Updated:</strong> {detailItem.updatedAt}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        subtitle="This action removes the project from the workspace."
        onClose={() => setDeleteTarget(null)}
      >
        {deleteTarget ? (
          <div>
            <p style={{ fontSize: "13.5px", marginTop: 0 }}>
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> ({deleteTarget.key})?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button type="button" className="btn-light-pill" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-pill"
                style={{ padding: "10px 16px" }}
                onClick={() => {
                  onDeleteProject(deleteTarget.id);
                  onNotify("success", "Project deleted", `${deleteTarget.name} removed.`);
                  setDeleteTarget(null);
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
