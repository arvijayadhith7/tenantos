# TenantOS Git & GitHub Collaboration Workflow

This document defines the official Git branching strategy, team responsibilities, Pull Request process, and conflict-resolution rules for the **TenantOS** 4-developer team.

---

## 1. Branch Architecture

```text
main (Production-ready stable code — protected)
 └── develop (Combined integration & testing branch — protected)
      ├── feature/vijay     (Tenant dashboard + architecture + integration + leadership)
      ├── feature/nitin     (Frontend UI/UX)
      ├── feature/akhilesh  (Backend + authentication + APIs / Database + RLS + security testing)
      └── feature/hariram   (Backend + authentication + APIs / Database + RLS + security testing)
```

| Branch | Purpose | Merges From | Merges Into | Direct Pushes |
| :--- | :--- | :--- | :--- | :--- |
| `main` | Production-ready stable code | `develop` (via PR only) | — | **Forbidden** |
| `develop` | Shared integration & testing branch | `feature/*` (via PR only) | `main` (via PR) | **Forbidden** |
| `feature/nitin` | Nitin's independent workspace | `develop` | `develop` (via PR) | Nitin only |
| `feature/akhilesh` | Akhilesh's independent workspace | `develop` | `develop` (via PR) | Akhilesh only |
| `feature/hariram` | Hariram's independent workspace | `develop` | `develop` (via PR) | Hariram only |
| `feature/vijay` | Vijay's independent workspace | `develop` | `develop` (via PR) | Vijay only |

---

## 2. Team Responsibilities

> **Note:** Responsibilities below are the default assignment and can be reconfigured by team agreement if tasks shift.

| Developer | Assigned Branch | Primary Scope |
| :--- | :--- | :--- |
| **Vijay** | `feature/vijay` | Tenant dashboard + architecture + integration + leadership |
| **Nitin** | `feature/nitin` | Frontend UI/UX |
| **Akhilesh Tiwari** | `feature/akhilesh` | Backend + authentication + APIs, Database + RLS + security testing |
| **Hariram** | `feature/hariram` | Backend + authentication + APIs, Database + RLS + security testing |

---

## 3. Daily Developer Workflow (Step-by-Step)

### Step 1: Sync `develop` and update your feature branch
Always start by pulling the latest `develop` and merging it into your assigned branch so you stay aligned with teammates.

```bash
git checkout develop
git pull origin develop

git checkout feature/<your-name>
git merge develop
```
*(If `feature/<your-name>` does not exist locally yet, create/track it from `origin/feature/<your-name>` or `develop`:)*
```bash
# If the branch already exists on GitHub:
git fetch origin
git checkout -b feature/<your-name> origin/feature/<your-name>

# Or if creating fresh from develop:
git checkout -b feature/<your-name> develop
```

### Step 2: Complete your assigned tasks
Work only on your assigned scope on `feature/<your-name>`.
- **Never** commit `.env`, `.env.local`, API keys, certificates, or credentials.
- **Never** modify another member's branch directly.

### Step 3: Commit with meaningful messages
Stage only the files you intend to commit and write clear, descriptive commit messages (Conventional Commits style recommended):

```bash
git status
git add <file1> <file2>
git commit -m "feat(backend): add tenant-scoped project endpoint"
```

Common prefixes:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation update
- `refactor:` code restructuring without behavior change
- `test:` adding or updating tests
- `chore:` tooling, config, or maintenance

### Step 4: Push your branch to GitHub
```bash
git push -u origin feature/<your-name>
```

### Step 5: Open a Pull Request targeting `develop`
1. Go to GitHub and open a Pull Request:
   - **Base branch:** `develop`
   - **Compare branch:** `feature/<your-name>`
2. Fill out the PR template (`.github/PULL_REQUEST_TEMPLATE.md`).
3. Ensure all CI checks pass and at least one teammate reviews and approves the PR.

### Step 6: Merge into `develop` & test integration
- Once approved and CI is green, merge the PR into `develop` (prefer **Squash and merge** or **Merge commit** — avoid rewriting shared history).
- Pull `develop` locally and run the full test suite on the integrated application.

### Step 7: Release `develop` to `main`
Only after `develop` is integrated and tested:
1. Open a Pull Request from `develop` -> `main`.
2. Require peer review approval and passing CI checks.
3. Merge into `main`. **Never** push directly to `main`.

---

## 4. Conflict Prevention & Resolution

### Strict Safety Rules
- **NEVER** force push (`git push --force` or `git push -f`).
- **NEVER** run destructive reset commands (`git reset --hard`, `git clean -fd`) on shared or unbacked work.
- **NEVER** delete existing branches (`main`, `develop`, or another member's branch).
- **NEVER** overwrite another member's work without coordinating first.

### Detecting & Resolving Conflicts Safely
Before opening a PR, always merge the latest `develop` into your feature branch locally:

```bash
git checkout develop
git pull origin develop
git checkout feature/<your-name>
git merge develop
```

If Git reports conflicts:
1. **Identify conflicting files:**
   ```bash
   git status
   ```
2. **Inspect and resolve each file carefully:**
   Open each file marked `both modified`, look for `<<<<<<<`, `=======`, `>>>>>>>` markers, and preserve both your changes and your teammate's changes as appropriate. Coordinate with the author of the conflicting change if unsure.
3. **Verify no conflict markers remain and run tests:**
   ```bash
   git diff --check
   # Run your project's test suite here
   ```
4. **Complete the merge commit and push:**
   ```bash
   git add <resolved-files>
   git commit -m "chore: resolve merge conflicts with develop"
   git push origin feature/<your-name>
   ```

---

## 5. Recommended GitHub Repository Settings (Manual Setup)

Configure the following in **GitHub → Repository → Settings → Branches → Add branch protection rule**:

1. **Protect `main`:**
   - Branch name pattern: `main`
   - Enable **Require a pull request before merging** (minimum **1–2 approvals**).
   - Enable **Dismiss stale pull request approvals when new commits are pushed**.
   - Enable **Require status checks to pass before merging** (select `Repository Hygiene & Secret Guard` and future test jobs).
   - Enable **Do not allow bypassing the above settings** (prevents direct pushes even by admins).
   - Disable **Allow force pushes** and **Allow deletions**.

2. **Protect `develop`:**
   - Branch name pattern: `develop`
   - Enable **Require a pull request before merging** (minimum **1 approval**).
   - Enable **Require status checks to pass before merging**.
   - Disable **Allow force pushes** and **Allow deletions**.
