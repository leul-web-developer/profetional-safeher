import { describe, expect, it } from "vitest";
import { getRoleDashboardPath, roleLoginLinks } from "./roles";

describe("role dashboard routes", () => {
    it("resolves canonical dashboard routes from the authenticated role", () => {
        expect(getRoleDashboardPath("SUPER_ADMIN")).toBe("/super-admin/dashboard");
        expect(getRoleDashboardPath("admin")).toBe("/admin/dashboard");
        expect(getRoleDashboardPath("MENTOR")).toBe("/mentor/dashboard");
        expect(getRoleDashboardPath("STUDENT")).toBe("/student/dashboard");
    });

    it("falls back to login for unknown roles and exposes one login link per role", () => {
        expect(getRoleDashboardPath("UNKNOWN")).toBe("/login");
        expect(getRoleDashboardPath(null)).toBe("/login");
        expect(roleLoginLinks.map(({ role }) => role)).toEqual(["SUPER_ADMIN", "ADMIN", "MENTOR", "STUDENT"]);
    });
});
