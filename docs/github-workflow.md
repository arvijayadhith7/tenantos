# TenantOS GitHub Workflow & Infotact Contribution Rules

## Branching Model
- `main`: Production-ready, protected branch. Never push unfinished work directly to `main`.
- `develop`: Integration and testing branch.
- Individual member branches:
  - **Team Lead (Vijay):** `feature/vijay`
  - **Member 1 (Nitin):** `feature/nitin`
  - **Member 2 (Akhilesh Tiwari):** `feature/akhilesh`
  - **Member 3 (Hariram):** `feature/hariram`

## Pull Request & Merge Rules
1. Never force-push (`git push --force`) or rewrite shared history.
2. Never destroy uncommitted work or overwrite another member's module.
3. Each member works on their own `feature/*` branch and opens a Pull Request into `develop` (or Team Lead-reviewed integration).
4. Team Lead reviews PRs and merges stable, tested `develop` into `main` via PR.

---

## Infotact Internship Handbook — Contribution Requirements

### Review Windows
- **MID REVIEW:**
  - Window: Last **14 days**.
  - Minimum **10 different commit days** per active member.
  - Every member must commit to their **own branch**.
- **FINAL REVIEW:**
  - Window: Last **20 days**.
  - **A meaningful commit on every single day** per active member (no missing days).
  - Every member must commit to their **own branch**.

### Valid vs Invalid Work
- **Valid:** Actual source-code changes, documentation, README updates, configuration changes, meaningful assets.
- **Invalid:** Empty commits, duplicate commits, single-character changes, artificial commit spam, meaningless changes.

### Daily Contribution Tracking Checklist
| Member | Branch | Day 1 | Day 2 | Day 3 | Day 4 | Day 5 | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Vijay (Team Lead) | `feature/vijay` | [ ] | [ ] | [ ] | [ ] | [ ] | Verify via `git log` |
| Nitin | `feature/nitin` | [ ] | [ ] | [ ] | [ ] | [ ] | Verify via `git log` |
| Akhilesh Tiwari | `feature/akhilesh` | [ ] | [ ] | [ ] | [ ] | [ ] | Verify via `git log` |
| Hariram | `feature/hariram` | [ ] | [ ] | [ ] | [ ] | [ ] | Verify via `git log` |
