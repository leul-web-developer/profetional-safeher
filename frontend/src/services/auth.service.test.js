import { beforeEach, describe, expect, it } from "vitest";
class MemoryStorage {
    values = new Map();
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, value); }
    removeItem(key) { this.values.delete(key); }
    clear() { this.values.clear(); }
}
describe("frontend demo authentication", () => {
    beforeEach(() => {
        Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
    });
    it("authenticates each seeded demo role", async () => {
        const { loginDemo, ensureDemoUsers } = await import("./auth.service");
        expect(ensureDemoUsers()).toHaveLength(7);
        expect((await loginDemo("superadmin@safeher.demo", "SafeHer123!", true)).role).toBe("SUPER_ADMIN");
        expect((await loginDemo("admin@safeher.demo", "SafeHer123!", true)).role).toBe("ADMIN");
        expect((await loginDemo("admin.bahir@safeher.demo", "SafeHer123!", true)).role).toBe("ADMIN");
        expect((await loginDemo("mentor@safeher.demo", "SafeHer123!", true)).role).toBe("MENTOR");
        expect((await loginDemo("mentor.bahir@safeher.demo", "SafeHer123!", true)).role).toBe("MENTOR");
        expect((await loginDemo("student@safeher.demo", "SafeHer123!", true)).role).toBe("STUDENT");
        expect((await loginDemo("student.bahir@safeher.demo", "SafeHer123!", true)).role).toBe("STUDENT");
    });
    it("rejects invalid demo credentials", async () => {
        const { loginDemo } = await import("./auth.service");
        await expect(loginDemo("student@safeher.demo", "wrong-password", false)).rejects.toThrow("incorrect");
    });
    it("registers and persists a new local student", async () => {
        const { registerDemo, getSession } = await import("./auth.service");
        const user = await registerDemo({
            fullName: "Test Student",
            email: "test.student@safeher.demo",
            phoneNumber: "+251900000099",
            password: "DemoPass123!",
            university: "Demo University",
            department: "Engineering",
            role: "STUDENT",
        });
        expect(user.role).toBe("STUDENT");
        expect(getSession()?.email).toBe("test.student@safeher.demo");
    });
    it("rejects public registration for privileged roles", async () => {
        const { registerDemo } = await import("./auth.service");
        await expect(registerDemo({
            fullName: "Fake Admin",
            email: "fake.admin@safeher.demo",
            phoneNumber: "+251900000098",
            password: "DemoPass123!",
            university: "Demo University",
            department: "Administration",
            role: "ADMIN",
        })).rejects.toThrow("Public registration");
    });
    it("rejects duplicate email registrations and stores no plaintext password", async () => {
        const { registerDemo, ensureDemoUsers } = await import("./auth.service");
        await registerDemo({
            fullName: "Duplicate Student",
            email: "duplicate.student@safeher.demo",
            phoneNumber: "+251900000097",
            password: "DemoPass123!",
            university: "Demo University",
            department: "Engineering",
            role: "STUDENT",
        });
        await expect(registerDemo({
            fullName: "Duplicate Again",
            email: "DUPLICATE.STUDENT@SAFEHER.DEMO",
            phoneNumber: "+251900000096",
            password: "AnotherPass123!",
            university: "Demo University",
            department: "Engineering",
            role: "STUDENT",
        })).rejects.toThrow("already exists");
        const stored = JSON.stringify(ensureDemoUsers());
        expect(stored).not.toContain("DemoPass123!");
        expect(stored).not.toContain("AnotherPass123!");
    });
    it("creates a persistent session and removes it on logout", async () => {
        const { loginDemo, getSession, logoutDemo } = await import("./auth.service");
        await loginDemo("student@safeher.demo", "SafeHer123!", true);
        expect(getSession()?.role).toBe("STUDENT");
        logoutDemo();
        expect(getSession()).toBeNull();
    });
    it("backfills relationships for existing demo accounts", async () => {
        globalThis.localStorage.setItem("safeher.demo.users", JSON.stringify([
            { id: "demo-student", fullName: "Abeba Bekele", email: "student@safeher.demo", role: "STUDENT", status: "ACTIVE", passwordHash: "existing", passwordSalt: "existing" },
            { id: "demo-mentor", fullName: "Hana Alemu", email: "mentor@safeher.demo", role: "MENTOR", status: "ACTIVE", passwordHash: "existing", passwordSalt: "existing" },
        ]));
        const { ensureDemoUsers } = await import("./auth.service");
        const users = ensureDemoUsers();
        expect(users.find((item) => item.email === "student@safeher.demo")?.assignedMentorId).toBe("demo-mentor");
        expect(users.find((item) => item.email === "mentor@safeher.demo")?.assignedStudentIds).toEqual(["demo-student"]);
    });
    it("rejects inactive demo accounts", async () => {
        globalThis.localStorage.setItem("safeher.demo.users", JSON.stringify([
            { id: "demo-student", fullName: "Abeba Bekele", email: "student@safeher.demo", role: "STUDENT", status: "INACTIVE", passwordHash: "existing", passwordSalt: "existing" },
        ]));
        const { loginDemo } = await import("./auth.service");
        await expect(loginDemo("student@safeher.demo", "SafeHer123!", true)).rejects.toThrow("inactive");
    });
    it("falls back safely when array data storage is malformed", async () => {
        globalThis.localStorage.setItem("safeher.data.courses", JSON.stringify({ malformed: true }));
        const { getCourses } = await import("./data.service");
        expect(Array.isArray(getCourses())).toBe(true);
        expect(getCourses().length).toBeGreaterThan(0);
    });
});
