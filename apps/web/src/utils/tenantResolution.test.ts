import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RestaurantTenant } from "../types/index.ts";
import { extractEmailDomainLabel, resolveTenantFromEmail } from "./tenantResolution.ts";

const SAMPLE_RESTAURANTS: RestaurantTenant[] = [
  {
    id: "ten_hotelsai",
    name: "Hotel Sai",
    subdomain: "hotelsai",
    plan: "Enterprise",
    status: "Active",
    address: "14 MG Road, Pune",
    phone: "+91 98220 11223",
    email: "ops@hotelsai.in",
    primaryColor: "#18181b",
    accentColor: "#f15a29",
    taxRatePct: 5,
    currencySymbol: "₹",
    memberCount: 12,
  },
  {
    id: "ten_hotelgateway",
    name: "Hotel Gateway",
    subdomain: "hotelgateway",
    plan: "Enterprise",
    status: "Active",
    address: "42 Marine Drive, Mumbai",
    phone: "+91 98201 33445",
    email: "ops@hotelgateway.com",
    primaryColor: "#0f172a",
    accentColor: "#2563eb",
    taxRatePct: 5,
    currencySymbol: "₹",
    memberCount: 10,
  },
  {
    id: "ten_hotelcountyard",
    name: "Hotel Countyard",
    subdomain: "hotelcountyard",
    plan: "Growth",
    status: "Active",
    address: "19 Residency Road, Bengaluru",
    phone: "+91 98450 55667",
    email: "ops@hotelcountyard.com",
    primaryColor: "#14532d",
    accentColor: "#16a34a",
    taxRatePct: 5,
    currencySymbol: "₹",
    memberCount: 7,
  },
];

describe("Email-Domain Tenant Resolution", () => {
  it("extracts domain label from user email", () => {
    assert.equal(extractEmailDomainLabel("vijay@hotelsai.com"), "hotelsai");
    assert.equal(extractEmailDomainLabel("Vijay@HotelGateway.com"), "hotelgateway");
    assert.equal(extractEmailDomainLabel("invalid-email"), "");
  });

  it("resolves active restaurants from matching email domains", () => {
    assert.equal(resolveTenantFromEmail("vijay@hotelsai.com", SAMPLE_RESTAURANTS)?.id, "ten_hotelsai");
    assert.equal(resolveTenantFromEmail("vijay@hotelgateway.com", SAMPLE_RESTAURANTS)?.id, "ten_hotelgateway");
    assert.equal(resolveTenantFromEmail("vijay@hotelcountyard.com", SAMPLE_RESTAURANTS)?.id, "ten_hotelcountyard");
  });

  it("returns null for unknown email domains", () => {
    assert.equal(resolveTenantFromEmail("user@gmail.com", SAMPLE_RESTAURANTS), null);
  });
});
