import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROLE_PERMISSION_MATRIX } from "../services/mockData.ts";
import {
  brandingSchema,
  inviteMemberSchema,
  loginSchema,
  projectSchema,
  signupSchema,
  workspaceSchema,
} from "./schemas.ts";

describe("TenantOS Frontend Zod Schemas & RBAC Matrix", () => {
  it("validates login and rejects invalid email or short password", () => {
    assert.equal(loginSchema.safeParse({ email: "vijay@tenantos.io", password: "Password123" }).success, true);
    assert.equal(loginSchema.safeParse({ email: "not-an-email", password: "Password123" }).success, false);
    assert.equal(loginSchema.safeParse({ email: "vijay@tenantos.io", password: "123" }).success, false);
  });

  it("validates signup and rejects short displayName", () => {
    assert.equal(
      signupSchema.safeParse({ displayName: "Vijay", email: "v@tenantos.io", password: "Password123" }).success,
      true
    );
    assert.equal(
      signupSchema.safeParse({ displayName: "V", email: "v@tenantos.io", password: "Password123" }).success,
      false
    );
  });

  it("validates workspace slug format", () => {
    assert.equal(
      workspaceSchema.safeParse({ name: "Acme", slug: "acme-corp", plan: "Enterprise", industry: "SaaS" }).success,
      true
    );
    assert.equal(
      workspaceSchema.safeParse({ name: "Acme", slug: "Invalid Slug!", plan: "Enterprise", industry: "SaaS" }).success,
      false
    );
  });

  it("validates project creation and rejects invalid uppercase key", () => {
    assert.equal(
      projectSchema.safeParse({
        name: "Gateway",
        key: "CORE",
        description: "Tenant routing layer",
        status: "Active",
        progressPct: 50,
      }).success,
      true
    );
    assert.equal(
      projectSchema.safeParse({
        name: "Gateway",
        key: "bad-key",
        description: "Tenant routing layer",
        status: "Active",
        progressPct: 50,
      }).success,
      false
    );
  });

  it("validates member invitation and branding hex colors", () => {
    assert.equal(inviteMemberSchema.safeParse({ email: "nitin@acme.io", role: "Admin" }).success, true);
    assert.equal(inviteMemberSchema.safeParse({ email: "bad-email", role: "Admin" }).success, false);
    assert.equal(
      brandingSchema.safeParse({ name: "Acme", primaryColor: "#18181b", accentColor: "#f15a29" }).success,
      true
    );
    assert.equal(
      brandingSchema.safeParse({ name: "Acme", primaryColor: "red", accentColor: "#f15a29" }).success,
      false
    );
  });

  it("enforces distinct permission scopes for Owner, Admin, and Member", () => {
    assert.equal(ROLE_PERMISSION_MATRIX.Owner.includes("workspace:delete"), true);
    assert.equal(ROLE_PERMISSION_MATRIX.Admin.includes("workspace:delete"), false);
    assert.equal(ROLE_PERMISSION_MATRIX.Member.includes("team:invite"), false);
  });
});
