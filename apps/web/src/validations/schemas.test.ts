import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ROLE_PERMISSION_MATRIX } from "../services/mockData.ts";
import {
  inviteMemberSchema,
  loginSchema,
  menuItemSchema,
  restaurantSchema,
  signupSchema,
} from "./schemas.ts";

describe("TenantOS Mini-Petpooja Schemas & RBAC Matrix", () => {
  it("validates login and signup schemas", () => {
    assert.equal(loginSchema.safeParse({ email: "ops@hotelsai.in", password: "Password123" }).success, true);
    assert.equal(loginSchema.safeParse({ email: "bad", password: "123" }).success, false);
    assert.equal(
      signupSchema.safeParse({ displayName: "Vijay", email: "v@hotelsai.in", password: "Password123" }).success,
      true
    );
  });

  it("validates restaurant onboarding and subdomain format", () => {
    assert.equal(
      restaurantSchema.safeParse({
        name: "Hotel Sai",
        subdomain: "hotelsai",
        address: "14 MG Road, Pune",
        phone: "+91 98220 11223",
        email: "ops@hotelsai.in",
        primaryColor: "#18181b",
        accentColor: "#f15a29",
        taxRatePct: 5,
      }).success,
      true
    );
    assert.equal(
      restaurantSchema.safeParse({
        name: "Hotel Sai",
        subdomain: "Invalid Subdomain!",
        address: "14 MG Road, Pune",
        phone: "+91 98220 11223",
        email: "ops@hotelsai.in",
        primaryColor: "#18181b",
        accentColor: "#f15a29",
        taxRatePct: 5,
      }).success,
      false
    );
  });

  it("validates menu item creation and Veg/Non-Veg classification", () => {
    assert.equal(
      menuItemSchema.safeParse({
        name: "Paneer Tikka",
        categoryId: "cat_starters",
        description: "Char-grilled cottage cheese",
        price: 260,
        vegType: "Veg",
        imageUrl: "",
      }).success,
      true
    );
    assert.equal(
      menuItemSchema.safeParse({
        name: "Paneer Tikka",
        categoryId: "cat_starters",
        description: "Char-grilled cottage cheese",
        price: -10,
        vegType: "Veg",
        imageUrl: "",
      }).success,
      false
    );
  });

  it("validates employee invitations and Owner/Manager/Waiter RBAC permissions", () => {
    assert.equal(inviteMemberSchema.safeParse({ email: "staff@hotelsai.in", role: "Waiter" }).success, true);
    assert.equal(inviteMemberSchema.safeParse({ email: "bad", role: "Waiter" }).success, false);

    assert.equal(ROLE_PERMISSION_MATRIX.Owner.includes("menu:delete"), true);
    assert.equal(ROLE_PERMISSION_MATRIX.Owner.includes("users:manage"), true);
    assert.equal(ROLE_PERMISSION_MATRIX.Manager.includes("menu:delete"), false);
    assert.equal(ROLE_PERMISSION_MATRIX.Manager.includes("reports:view"), true);
    assert.equal(ROLE_PERMISSION_MATRIX.Waiter.includes("billing:create"), true);
    assert.equal(ROLE_PERMISSION_MATRIX.Waiter.includes("menu:create"), false);
  });
});
