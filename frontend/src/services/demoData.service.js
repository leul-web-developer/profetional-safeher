import { readStorage, removeStorage, storageKeys, writeStorage } from "./storage.service";

export const DEMO_SEED_VERSION = "2027-01-20.1";

const universities = [
    { id: "university-aa", name: "Addis Ababa University", status: "Active", students: 420, mentors: 28 },
    { id: "university-bdu", name: "Bahir Dar University", status: "Active", students: 310, mentors: 21 },
    { id: "university-hawassa", name: "Hawassa University", status: "Active", students: 245, mentors: 16 },
];

const departments = [
    { id: "dept-cs", universityId: "university-aa", name: "Computer Science" },
    { id: "dept-se", universityId: "university-aa", name: "Software Engineering" },
    { id: "dept-ece", universityId: "university-bdu", name: "Electrical and Computer Engineering" },
    { id: "dept-medicine", universityId: "university-hawassa", name: "Medicine" },
];

const reports = [
    { id: "report-aa-q1", universityId: "university-aa", title: "Addis Ababa University Q1 learning report", period: "2027", status: "Demo preview", aggregateOnly: true },
    { id: "report-bdu-q1", universityId: "university-bdu", title: "Bahir Dar University Q1 participation report", period: "2027", status: "Demo preview", aggregateOnly: true },
];

const applications = [
    { id: "application-scholarship-abeba", studentId: "demo-student", universityId: "university-aa", opportunityId: "scholarship-1", type: "Scholarship", status: "Under Review", updatedAt: "2027-01-20T09:00:00.000Z" },
    { id: "application-career-abeba", studentId: "demo-student", universityId: "university-aa", opportunityId: "opportunity-1", type: "Career", status: "Submitted", updatedAt: "2027-01-20T09:00:00.000Z" },
];

function readArray(key, fallback) {
    const value = readStorage(key, fallback);
    return Array.isArray(value) ? value : fallback;
}

function mergeSeed(key, seed) {
    const current = readArray(key, seed);
    const byId = new Map(current.map((item) => [item.id, item]));
    for (const item of seed) {
        if (!byId.has(item.id)) byId.set(item.id, item);
    }
    return writeStorage(key, Array.from(byId.values()));
}

export function seedDemoData() {
    const seededVersion = readStorage(storageKeys.demoSeedVersion, null);
    if (seededVersion === DEMO_SEED_VERSION) return false;

    mergeSeed(storageKeys.universities, universities);
    mergeSeed(storageKeys.departments, departments);
    mergeSeed(storageKeys.reports, reports);
    mergeSeed(storageKeys.applications, applications);

    if (!readStorage(storageKeys.platformActivity, null)) {
        writeStorage(storageKeys.platformActivity, [
            { id: "activity-1", action: "Demo platform started", actor: "SAFEHER System", createdAt: "2027-01-20T09:00:00.000Z" },
        ]);
    }
    if (!readStorage(storageKeys.notifications, null)) {
        writeStorage(storageKeys.notifications, [
            { id: "notification-1", title: "Welcome to SAFEHER", body: "Explore your role workspace and the eight SAFEHER modules.", createdAt: "2027-01-20T09:00:00.000Z", read: false },
        ]);
    }
    if (!readStorage(storageKeys.communityProfiles, null)) {
        writeStorage(storageKeys.communityProfiles, [
            { id: "profile-abeba", name: "Abeba Bekele", role: "STUDENT", universityId: "university-aa", department: "Software Engineering", interests: ["Research", "Leadership"], achievement: "Community Research Leader" },
            { id: "profile-hana", name: "Hana Alemu", role: "MENTOR", universityId: "university-aa", department: "Computer Science", assignedStudentIds: ["demo-student"], interests: ["Academic mentoring", "Communication"], achievement: "Certified SAFEHER Mentor" },
        ]);
    }
    if (!readStorage(storageKeys.counselingRequests, null)) {
        writeStorage(storageKeys.counselingRequests, [
            { id: "counseling-1", studentId: "demo-student", mentorId: "demo-mentor", subject: "Academic confidence", summary: "Fictional assigned-student counseling request.", status: "Requested" },
            { id: "counseling-bdu", studentId: "demo-student-bahir", mentorId: "demo-mentor-bahir", subject: "Engineering study guidance", summary: "Fictional Bahir Dar student guidance request.", status: "Requested" },
        ]);
    }
    if (!readStorage(storageKeys.appointments, null)) {
        writeStorage(storageKeys.appointments, [
            { id: "appointment-1", mentorId: "demo-mentor", studentId: "demo-student", title: "Weekly guidance check-in", date: "2027-01-28T10:00", student: "Abeba Bekele", status: "Scheduled" },
            { id: "appointment-bdu", mentorId: "demo-mentor-bahir", studentId: "demo-student-bahir", title: "Bahir Dar mentoring check-in", date: "2027-01-29T11:00", student: "Sara Bekele", status: "Scheduled" },
        ]);
    }
    if (!readStorage(storageKeys.mentorshipProgress, null)) {
        writeStorage(storageKeys.mentorshipProgress, [
            { id: "progress-1", mentorId: "demo-mentor", studentId: "demo-student", note: "Demonstration learning progress is on track.", progress: "On track", createdAt: "2027-01-20T09:00:00.000Z" },
            { id: "progress-bdu", mentorId: "demo-mentor-bahir", studentId: "demo-student-bahir", note: "Bahir Dar demonstration progress is on track.", progress: "On track", createdAt: "2027-01-20T09:00:00.000Z" },
        ]);
    }
    writeStorage(storageKeys.demoSeedVersion, DEMO_SEED_VERSION);
    return true;
}

export function resetDemoData() {
    const dataKeys = [
        storageKeys.universities, storageKeys.departments, storageKeys.reports, storageKeys.applications,
        storageKeys.platformActivity, storageKeys.notifications, storageKeys.notificationReadByUser, storageKeys.savedListingsByUser, storageKeys.communityProfiles, storageKeys.mentorshipRequests,
        storageKeys.platformSettings,
        storageKeys.cvProfile, storageKeys.cvProfiles,
        storageKeys.counselingRequests, storageKeys.appointments, storageKeys.mentorshipProgress,
        storageKeys.courses, storageKeys.scholarships, storageKeys.opportunities, storageKeys.posts,
        storageKeys.academyPrograms, storageKeys.academyAnnouncements, storageKeys.achievements,
        storageKeys.innovationProjects, storageKeys.safetyCases, storageKeys.certificates,
        storageKeys.demoSeedVersion,
    ];
    for (const key of dataKeys) removeStorage(key);
    seedDemoData();
}

export function getUniversities() {
    return readArray(storageKeys.universities, universities);
}

export function saveUniversities(items) {
    return writeStorage(storageKeys.universities, Array.isArray(items) ? items : universities);
}

export function getDepartments() {
    return readArray(storageKeys.departments, departments);
}

export function saveDepartments(items) {
    return writeStorage(storageKeys.departments, Array.isArray(items) ? items : []);
}

export function getReports() {
    return readArray(storageKeys.reports, reports);
}

export function saveReports(items) {
    return writeStorage(storageKeys.reports, Array.isArray(items) ? items : []);
}

export function getApplications() {
    return readArray(storageKeys.applications, applications);
}

export function saveApplications(items) {
    return writeStorage(storageKeys.applications, Array.isArray(items) ? items : []);
}
