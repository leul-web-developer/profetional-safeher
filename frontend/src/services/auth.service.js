import { readStorage, removeStorage, storageKeys, writeStorage } from "./storage.service";
const DEMO_PASSWORD = "SafeHer123!";
const PBKDF2_ITERATIONS = 120_000;
const demoUsers = [
    {
        id: "demo-super-admin",
        fullName: "Sara Tesfaye",
        email: "superadmin@safeher.demo",
        phoneNumber: "+251 900 000 001",
        passwordHash: "",
        passwordSalt: "",
        role: "SUPER_ADMIN",
        university: "SAFEHER Platform",
        department: "Platform Governance",
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-admin",
        fullName: "Liya Mekonnen",
        email: "admin@safeher.demo",
        phoneNumber: "+251 900 000 002",
        passwordHash: "",
        passwordSalt: "",
        role: "ADMIN",
        university: "Addis Ababa University",
        department: "Student Services",
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-admin-bahir",
        fullName: "Dawit Alem",
        email: "admin.bahir@safeher.demo",
        phoneNumber: "+251 900 000 007",
        passwordHash: "",
        passwordSalt: "",
        role: "ADMIN",
        university: "Bahir Dar University",
        department: "Academic Administration",
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-mentor",
        fullName: "Hana Alemu",
        email: "mentor@safeher.demo",
        phoneNumber: "+251 900 000 003",
        passwordHash: "",
        passwordSalt: "",
        role: "MENTOR",
        university: "Addis Ababa University",
        department: "Computer Science",
        assignedStudentIds: ["demo-student"],
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-mentor-bahir",
        fullName: "Marta Girma",
        email: "mentor.bahir@safeher.demo",
        phoneNumber: "+251 900 000 005",
        passwordHash: "",
        passwordSalt: "",
        role: "MENTOR",
        university: "Bahir Dar University",
        department: "Engineering",
        assignedStudentIds: ["demo-student-bahir"],
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-student",
        fullName: "Abeba Bekele",
        email: "student@safeher.demo",
        phoneNumber: "+251 900 000 004",
        passwordHash: "",
        passwordSalt: "",
        role: "STUDENT",
        university: "Addis Ababa University",
        department: "Software Engineering",
        assignedMentorId: "demo-mentor",
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
        id: "demo-student-bahir",
        fullName: "Sara Bekele",
        email: "student.bahir@safeher.demo",
        phoneNumber: "+251 900 000 006",
        passwordHash: "",
        passwordSalt: "",
        role: "STUDENT",
        university: "Bahir Dar University",
        department: "Electrical and Computer Engineering",
        assignedMentorId: "demo-mentor-bahir",
        status: "ACTIVE",
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
    },
];
export function ensureDemoUsers() {
    const users = readStorage(storageKeys.users, []);
    if (users.length === 0) {
        if (!writeStorage(storageKeys.users, demoUsers)) {
            throw new Error("Browser LocalStorage is unavailable. Enable local storage and try again.");
        }
        return demoUsers.map((user) => ({ ...user }));
    }
    const merged = users.map((user) => {
        const legacy = user;
        if (!("passwordHash" in user) || !user.passwordHash) {
            const { password, ...safeUser } = legacy;
            void password;
            return safeUser;
        }
        const seed = demoUsers.find((item) => item.email.toLowerCase() === user.email?.toLowerCase());
        if (!seed) return user;
        return {
            ...seed,
            ...user,
            university: user.university || seed.university,
            department: user.department || seed.department,
            status: user.status || seed.status,
        };
    });
    let changed = false;
    for (const demoUser of demoUsers) {
        if (!merged.some((user) => user.email.toLowerCase() === demoUser.email.toLowerCase())) {
            merged.push({ ...demoUser });
            changed = true;
        }
    }
    if (changed) {
        if (!writeStorage(storageKeys.users, merged)) {
            throw new Error("Browser LocalStorage is unavailable. Enable local storage and try again.");
        }
    }
    return merged;
}
function bytesToBase64(bytes) {
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary);
}
function base64ToBytes(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}
export async function createPasswordHash(password, providedSalt) {
    const sourceSalt = providedSalt ? base64ToBytes(providedSalt) : crypto.getRandomValues(new Uint8Array(16));
    const salt = new Uint8Array(sourceSalt.length);
    salt.set(sourceSalt);
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" }, keyMaterial, 256);
    return { hash: bytesToBase64(new Uint8Array(bits)), salt: bytesToBase64(salt) };
}
function constantTimeEqual(left, right) {
    if (left.length !== right.length)
        return false;
    let difference = 0;
    for (let index = 0; index < left.length; index += 1) {
        difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
    }
    return difference === 0;
}
export function getSession() {
    return readStorage(storageKeys.session, null);
}
export async function loginDemo(email, password, rememberMe) {
    if (!email?.trim() || !password) {
        throw new Error("Enter both your email and password.");
    }
    const users = ensureDemoUsers();
    const user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
    if (!user)
        throw new Error("The demo email or password is incorrect.");
    if (user.status === "INACTIVE") {
        throw new Error("This demo account is inactive. Ask a Super Admin to activate it.");
    }
    let passwordSalt = user.passwordSalt;
    if (!passwordSalt) {
        passwordSalt = bytesToBase64(new TextEncoder().encode(`safeher-demo-${user.id}`));
    }
    const candidate = await createPasswordHash(password, passwordSalt);
    let matches = Boolean(user.passwordHash) && constantTimeEqual(candidate.hash, user.passwordHash);
    if (!user.passwordHash) {
        const demoPassword = user.email.endsWith("@safeher.demo") ? DEMO_PASSWORD : "";
        if (demoPassword) {
            const demoHash = await createPasswordHash(demoPassword, passwordSalt);
            matches = constantTimeEqual(candidate.hash, demoHash.hash);
            if (matches) {
                user.passwordHash = demoHash.hash;
                user.passwordSalt = demoHash.salt;
                writeStorage(storageKeys.users, users);
            }
        }
    }
    if (!matches)
        throw new Error("The demo email or password is incorrect.");
    const session = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        university: user.university,
        department: user.department,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt,
        createdAt: user.createdAt,
    };
    if (!writeStorage(storageKeys.session, session)) {
        throw new Error("The demo session could not be saved. Check browser storage settings.");
    }
    return session;
}
export async function registerDemo(input) {
    if (!input.fullName?.trim()) throw new Error("Enter your full name.");
    if (!input.email?.trim()) throw new Error("Enter your email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) throw new Error("Enter a valid email address.");
    if (!input.phoneNumber?.trim()) throw new Error("Enter your phone number.");
    if (!input.password) throw new Error("Create a password.");
    if (input.password.length < 12) throw new Error("Use at least 12 characters for the demo password.");
    if (!/[a-z]/.test(input.password) || !/[A-Z]/.test(input.password) || !/[0-9]/.test(input.password) || !/[^A-Za-z0-9]/.test(input.password)) {
        throw new Error("Use uppercase and lowercase letters, a number, and a symbol.");
    }
    if (!input.university?.trim()) throw new Error("Enter your university.");
    if (!input.department?.trim()) throw new Error("Enter your department.");
    if (input.role !== "STUDENT" && input.role !== "MENTOR") {
        throw new Error("Public registration can create only Student or Mentor demo accounts.");
    }
    const users = ensureDemoUsers();
    if (users.some((user) => user.email.toLowerCase() === input.email.trim().toLowerCase())) {
        throw new Error("A demo account with this email already exists.");
    }
    const now = new Date().toISOString();
    const password = await createPasswordHash(input.password);
    const user = {
        id: crypto.randomUUID(),
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        phoneNumber: input.phoneNumber.trim(),
        passwordHash: password.hash,
        passwordSalt: password.salt,
        role: input.role,
        university: input.university.trim(),
        department: input.department.trim(),
        status: "ACTIVE",
        emailVerifiedAt: now,
        createdAt: now,
    };
    if (!writeStorage(storageKeys.users, [...users, user])) {
        throw new Error("The demo account could not be saved. Check browser storage settings.");
    }
    const session = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        university: user.university,
        department: user.department,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt,
        createdAt: user.createdAt,
    };
    if (!writeStorage(storageKeys.session, session)) {
        throw new Error("The demo account was created, but the session could not be saved.");
    }
    return session;
}
export function logoutDemo() {
    removeStorage(storageKeys.session);
}
export function updateDemoProfile(id, updates) {
    const users = ensureDemoUsers();
    const index = users.findIndex((user) => user.id === id);
    if (index < 0)
        return null;
    const updated = { ...users[index], ...updates };
    users[index] = updated;
    writeStorage(storageKeys.users, users);
    const session = getSession();
    if (!session)
        return null;
    const nextSession = {
        id: updated.id,
        fullName: updated.fullName,
        email: updated.email,
        phoneNumber: updated.phoneNumber,
        role: updated.role,
        university: updated.university,
        department: updated.department,
        status: updated.status,
        emailVerifiedAt: updated.emailVerifiedAt,
        createdAt: updated.createdAt,
    };
    writeStorage(storageKeys.session, nextSession);
    return nextSession;
}
