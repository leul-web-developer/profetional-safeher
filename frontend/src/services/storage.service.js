export const storageKeys = {
    users: "safeher.demo.users",
    session: "safeher.demo.session",
    courses: "safeher.data.courses",
    scholarships: "safeher.data.scholarships",
    opportunities: "safeher.data.opportunities",
    posts: "safeher.data.posts",
    notifications: "safeher.data.notifications",
    supportRequests: "safeher.data.support-requests",
    academyPrograms: "safeher.data.academy-programs",
    academyAnnouncements: "safeher.data.academy-announcements",
    achievements: "safeher.data.achievements",
    cvProfile: "safeher.data.cv-profile",
    cvProfiles: "safeher.data.cv-profiles",
    notificationReadByUser: "safeher.data.notification-read-by-user",
    savedListingsByUser: "safeher.data.saved-listings-by-user",
    communityProfiles: "safeher.data.community-profiles",
    mentorshipRequests: "safeher.data.mentorship-requests",
    innovationProjects: "safeher.data.innovation-projects",
    safetyCases: "safeher.data.safety-cases",
    counselingRequests: "safeher.data.counseling-requests",
    appointments: "safeher.data.appointments",
    mentorshipProgress: "safeher.data.mentorship-progress",
    platformActivity: "safeher.data.platform-activity",
    platformSettings: "safeher.data.platform-settings",
    communityMemberships: "safeher.community.memberships.v1",
    communityChatMessages: "safeher.community.chat-messages.v1",
    communityReports: "safeher.community.reports.v1",
    universityProfile: "safeher.data.university-profile",
    certificates: "safeher.data.certificates",
    universities: "safeher.data.universities",
    departments: "safeher.data.departments",
    reports: "safeher.data.reports",
    applications: "safeher.data.applications",
    demoSeedVersion: "safeher.data.seed-version",
    profile: "safeher.data.profile",
    profileImage: "safeher.data.profile-image",
};
export function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    }
    catch {
        return fallback;
    }
}
export function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    }
    catch {
        return false;
    }
}
export function removeStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    }
    catch {
        return false;
    }
}
