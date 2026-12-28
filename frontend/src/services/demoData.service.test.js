import { beforeEach, describe, expect, it } from "vitest";
import { resetDemoData } from "./demoData.service";
import { storageKeys } from "./storage.service";

class MemoryStorage {
    values = new Map();
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, value); }
    removeItem(key) { this.values.delete(key); }
    clear() { this.values.clear(); }
}

describe("demo data reset", () => {
    beforeEach(() => {
        Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
    });

    it("clears demonstration requests and notification reads while preserving registered accounts", () => {
        const user = { id: "custom-student", email: "student@example.test" };
        localStorage.setItem(storageKeys.users, JSON.stringify([user]));
        localStorage.setItem(storageKeys.mentorshipRequests, JSON.stringify([{ id: "request-1" }]));
        localStorage.setItem(storageKeys.notificationReadByUser, JSON.stringify({ "custom-student": ["notification-1"] }));
        localStorage.setItem(storageKeys.savedListingsByUser, JSON.stringify({ "custom-student": ["listing-1"] }));
        localStorage.setItem(storageKeys.platformSettings, JSON.stringify({ disabledModuleIds: ["community"] }));
        localStorage.setItem(storageKeys.cvProfile, JSON.stringify({ headline: "Legacy CV" }));
        localStorage.setItem(storageKeys.cvProfiles, JSON.stringify({ "custom-student": { headline: "CV" } }));

        resetDemoData();

        expect(localStorage.getItem(storageKeys.mentorshipRequests)).toBeNull();
        expect(localStorage.getItem(storageKeys.notificationReadByUser)).toBeNull();
        expect(localStorage.getItem(storageKeys.savedListingsByUser)).toBeNull();
        expect(localStorage.getItem(storageKeys.platformSettings)).toBeNull();
        expect(localStorage.getItem(storageKeys.cvProfile)).toBeNull();
        expect(localStorage.getItem(storageKeys.cvProfiles)).toBeNull();
        expect(JSON.parse(localStorage.getItem(storageKeys.users))).toEqual([user]);
    });
});
