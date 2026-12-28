import { beforeEach, describe, expect, it } from "vitest";

class MemoryStorage {
    values = new Map();
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, value); }
    removeItem(key) { this.values.delete(key); }
    clear() { this.values.clear(); }
}

describe("user-scoped demonstration data", () => {
    beforeEach(() => {
        Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
    });

    it("marks notifications read for one user without changing shared notification records", async () => {
        const { getNotifications, getUnreadNotificationsForUser, markNotificationsReadForUser, saveNotifications } = await import("./data.service");
        saveNotifications([{ id: "notification-1", title: "Welcome", body: "Demo", read: false }]);

        expect(markNotificationsReadForUser("student-a")).toBe(true);
        expect(getUnreadNotificationsForUser("student-a")).toHaveLength(0);
        expect(getUnreadNotificationsForUser("student-b")).toHaveLength(1);
        expect(getNotifications()[0].read).toBe(false);
    });

    it("reads course enrollment and progress for the requested student only", async () => {
        const { getCourseProgress, isCourseEnrolled } = await import("./data.service");
        const course = {
            enrolledStudentIds: ["student-a"],
            progressByStudentId: { "student-a": 35 },
        };

        expect(isCourseEnrolled(course, "student-a")).toBe(true);
        expect(isCourseEnrolled(course, "student-b")).toBe(false);
        expect(getCourseProgress(course, "student-a")).toBe(35);
        expect(getCourseProgress(course, "student-b")).toBe(0);
    });

    it("stores platform module availability and treats the learning alias consistently", async () => {
        const { getPlatformSettings, isPlatformModuleEnabled, savePlatformSettings } = await import("./data.service");

        expect(isPlatformModuleEnabled("learning")).toBe(true);
        expect(savePlatformSettings({ disabledModuleIds: ["academic-tutorials"] })).toBe(true);
        expect(isPlatformModuleEnabled("academic-tutorials")).toBe(false);
        expect(isPlatformModuleEnabled("learning")).toBe(false);
        expect(getPlatformSettings().disabledModuleIds).toEqual(["academic-tutorials"]);
    });
});
