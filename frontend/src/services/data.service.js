import { readStorage, storageKeys, writeStorage } from "./storage.service";
const courses = [
    { id: "course-1", code: "CS101", title: "Programming Fundamentals", department: "Computer Science", year: "1st Year", category: "Academic Excellence", instructor: "Hana Alemu", description: "Build strong problem-solving habits and introductory programming skills.", level: "Beginner", resourceType: "Both", enrolled: false, progress: 0, videoLabel: "Programming overview", pdfLabel: "Programming fundamentals notes" },
    { id: "course-2", code: "SE220", title: "Software Requirements Engineering", department: "Software Engineering", year: "2nd Year", category: "Academic Excellence", instructor: "Marta Girma", description: "Practice requirements gathering, analysis, modeling, and validation.", level: "Intermediate", resourceType: "PDF", enrolled: false, progress: 0, videoLabel: "Requirements workshop", pdfLabel: "Requirements engineering guide" },
    { id: "course-3", code: "ECE310", title: "Digital Systems", department: "Electrical and Computer Engineering", year: "3rd Year", category: "Academic Excellence", instructor: "Selam Worku", description: "Explore digital logic, circuits, system design, and simulation.", level: "Intermediate", resourceType: "Both", enrolled: false, progress: 0, videoLabel: "Digital systems lecture", pdfLabel: "Digital systems workbook" },
    { id: "course-4", code: "MKT201", title: "Marketing Principles", department: "Marketing Management", year: "2nd Year", category: "Academic Excellence", instructor: "Liya Mekonnen", description: "Learn market research, segmentation, branding, and campaign planning.", level: "Beginner", resourceType: "PDF", enrolled: false, progress: 0, videoLabel: "Marketing overview", pdfLabel: "Marketing principles notes" },
    { id: "course-5", code: "ECN301", title: "Development Economics", department: "Economics", year: "3rd Year", category: "Academic Excellence", instructor: "Sara Tesfaye", description: "Analyze development indicators, policy, institutions, and economic growth.", level: "Intermediate", resourceType: "Both", enrolled: false, progress: 0, videoLabel: "Development economics lecture", pdfLabel: "Development economics reader" },
    { id: "course-6", code: "LAW410", title: "Women and the Law", department: "Law", year: "4th Year", category: "Academic Excellence", instructor: "Rahel Alem", description: "Study legal rights, protection frameworks, and access to justice.", level: "Advanced", resourceType: "PDF", enrolled: false, progress: 0, videoLabel: "Legal rights overview", pdfLabel: "Women and the law notes" },
    { id: "course-7", code: "MED205", title: "Community Health Foundations", department: "Medicine", year: "2nd Year", category: "Academic Excellence", instructor: "Dr. Tigist Fikadu", description: "Understand community health, prevention, referrals, and wellbeing.", level: "Intermediate", resourceType: "Both", enrolled: false, progress: 0, videoLabel: "Community health lecture", pdfLabel: "Community health handbook" },
    { id: "course-8", code: "GEN401", title: "Independent Research Studio", department: "Other Departments", year: "Other Years", category: "Academic Excellence", instructor: "Hana Alemu", description: "Design and present an interdisciplinary demonstration research project.", level: "Advanced", resourceType: "Both", enrolled: false, progress: 0, videoLabel: "Research studio", pdfLabel: "Independent research guide" },
];
const scholarships = [
    { id: "scholarship-1", title: "Women in STEM Scholarship", provider: "SAFEHER Partner Network", university: "Addis Ababa University", category: "STEM", deadline: "2027-03-30", location: "Ethiopia", amount: "Full tuition support", funding: "Tuition, learning resources and annual renewal", eligibility: "Women students enrolled in science, technology or engineering.", academics: "Minimum CGPA 3.2 and good academic standing.", instructions: "Submit the local demonstration application and prepare a 500-word academic statement.", description: "Supports women students in science, technology and engineering.", saved: false, applied: false, applicationStatus: "Draft" },
    { id: "scholarship-2", title: "Community Leadership Fellowship", provider: "Youth Opportunity Hub", university: "Regional University Network", category: "Leadership", deadline: "2027-05-15", location: "Africa", amount: "Stipend and training", funding: "Monthly stipend and leadership training", eligibility: "Emerging women leaders aged 18-30 with a community project.", academics: "Ongoing tertiary education or equivalent experience.", instructions: "Record a local application and prepare a community project outline.", description: "Funds emerging women leaders building community projects.", saved: false, applied: false, applicationStatus: "Draft" },
];
const opportunities = [
    { id: "opportunity-1", title: "Junior Frontend Intern", organization: "Digital Ethiopia Collective", employerProfile: "A technology collective supporting digital skills and inclusive product teams.", category: "Technology", type: "Internship", location: "Addis Ababa", deadline: "2027-04-10", qualifications: "Basic HTML, CSS and JavaScript; willingness to learn React.", instructions: "Submit the local application and prepare a portfolio link or project summary.", description: "A 12-week frontend learning placement for emerging developers.", careerResources: ["Frontend learning path", "Technical interview practice"], applied: false, applicationStatus: "Draft", saved: false },
    { id: "opportunity-2", title: "Community Safeguarding Assistant", organization: "Women and Youth Alliance", employerProfile: "A community organization connecting women and youth with safe support services.", category: "Community", type: "Volunteer", location: "Hybrid", deadline: "2027-06-01", qualifications: "Communication skills, consent awareness and reliable follow-through.", instructions: "Record a local demonstration application and provide a short motivation.", description: "Support consent-based community education and referral activities.", careerResources: ["Community safeguarding guide", "Professional communication"], applied: false, applicationStatus: "Draft", saved: false },
];
const posts = [
    { id: "post-1", author: "Hana Alemu", role: "MENTOR", title: "Study circle: research without overwhelm", body: "Share your research question below and we can build a supportive learning plan.", createdAt: "2026-12-20T10:00:00.000Z", likes: 12, liked: false, comments: [{ id: "comment-1", author: "Abeba Bekele", body: "I would like to join!", createdAt: "2026-12-21T08:00:00.000Z" }] },
];
const notifications = [
    { id: "notification-1", title: "Welcome to SAFEHER", body: "Explore your role workspace and the eight SAFEHER modules.", createdAt: "2026-12-20T09:00:00.000Z", read: false },
];
const supportRequests = [];
const academyPrograms = [
    { id: "program-leadership", category: "Leadership development", title: "Women in Leadership Foundations", description: "Build ethical leadership, decision-making, and community influence.", type: "Training", duration: "6 weeks", mentor: "Hana Alemu", registered: false },
    { id: "program-personal", category: "Personal development", title: "Confidence and Wellbeing", description: "Strengthen confidence, boundaries, habits, and personal resilience.", type: "Training", duration: "4 weeks", mentor: "Marta Girma", registered: false },
    { id: "program-communication", category: "Communication skills", title: "Professional Communication Lab", description: "Practice presentations, negotiation, listening, and difficult conversations.", type: "Workshop", duration: "2 weeks", mentor: "Selam Worku", registered: false },
    { id: "program-entrepreneurship", category: "Entrepreneurship", title: "Women-Led Venture Starter", description: "Develop a practical idea, customer proposition, and sustainable plan.", type: "Mentorship", duration: "8 weeks", mentor: "Liya Mekonnen", registered: false },
    { id: "program-finance", category: "Financial literacy", title: "Personal Finance and Budgeting", description: "Learn saving, budgeting, credit, and long-term financial planning.", type: "Training", duration: "3 weeks", mentor: "Sara Tesfaye", registered: false },
    { id: "program-career", category: "Career development", title: "Career Readiness Studio", description: "Prepare a professional profile, portfolio, interview stories, and career plan.", type: "Mentorship", duration: "5 weeks", mentor: "Hana Alemu", registered: false },
];
const academyAnnouncements = [
    { id: "announcement-1", title: "Mentorship applications open", body: "Explore upcoming mentoring cohorts and register for an available academy program.", date: "2027-01-10" },
    { id: "announcement-2", title: "Recognition circle", body: "Student achievements will be featured in the academy recognition section.", date: "2027-01-18" },
];
const achievements = [
    { id: "achievement-1", name: "Abeba Bekele", title: "Community Research Leader", description: "Recognized for leading a supportive peer research circle.", photoUrl: "", createdAt: "2027-01-12T09:00:00.000Z" },
];
const communityProfiles = [
    { id: "profile-abeba", name: "Abeba Bekele", role: "STUDENT", department: "Software Engineering", interests: ["Research", "Leadership"], achievement: "Community Research Leader" },
    { id: "profile-hana", name: "Hana Alemu", role: "MENTOR", department: "Computer Science", interests: ["Academic mentoring", "Communication"], achievement: "Certified SAFEHER Mentor" },
];
const mentorshipRequests = [];
const innovationProjects = [
    { id: "innovation-1", title: "Safe Learning Network", category: "Education Technology", owner: "Abeba Bekele", description: "A peer-support platform for students to organize study circles.", status: "Draft", resources: ["Lean startup canvas", "Women-led venture mentorship"], documentName: "" },
    { id: "innovation-2", title: "HerGrow Finance", category: "Financial Technology", owner: "Liya Mekonnen", description: "A financial literacy and savings tool for women-led microbusinesses.", status: "In Progress", resources: ["Financial literacy program", "Entrepreneurship mentorship"], documentName: "" },
];
const safetyCases = [];
const counselingRequests = [
    { id: "counseling-1", subject: "Academic confidence", summary: "Fictional assigned-student counseling request.", studentId: "demo-student", status: "Requested" },
];
const appointments = [
    { id: "appointment-1", title: "Weekly guidance check-in", date: "2027-01-28T10:00", student: "Abeba Bekele", status: "Scheduled" },
];
const mentorshipProgress = [
    { id: "progress-1", studentId: "demo-student", note: "Demonstration learning progress is on track.", progress: "On track", createdAt: "2027-01-20T09:00:00.000Z" },
];
const platformActivity = [
    { id: "activity-1", action: "Demo platform started", actor: "SAFEHER System", createdAt: "2027-01-20T09:00:00.000Z" },
];
const universityProfile = {
    name: "Addis Ababa University",
    departments: ["Computer Science", "Software Engineering", "Engineering", "Business", "Law", "Medicine"],
    status: "Active",
};
const certificates = [];
export function getCourses() {
    return readStorage(storageKeys.courses, courses);
}
export function saveCourses(items) {
    return writeStorage(storageKeys.courses, items);
}
export function getScholarships() {
    return readStorage(storageKeys.scholarships, scholarships);
}
export function saveScholarships(items) {
    return writeStorage(storageKeys.scholarships, items);
}
export function getOpportunities() {
    return readStorage(storageKeys.opportunities, opportunities);
}
export function saveOpportunities(items) {
    return writeStorage(storageKeys.opportunities, items);
}
export function getPosts() {
    return readStorage(storageKeys.posts, posts);
}
export function savePosts(items) {
    return writeStorage(storageKeys.posts, items);
}
export function getNotifications() {
    return readStorage(storageKeys.notifications, notifications);
}
export function saveNotifications(items) {
    return writeStorage(storageKeys.notifications, items);
}
export function getSupportRequests() {
    return readStorage(storageKeys.supportRequests, supportRequests);
}
export function saveSupportRequests(items) {
    return writeStorage(storageKeys.supportRequests, items);
}
export function getAcademyPrograms() {
    return readStorage(storageKeys.academyPrograms, academyPrograms);
}
export function saveAcademyPrograms(items) {
    return writeStorage(storageKeys.academyPrograms, items);
}
export function getAcademyAnnouncements() {
    return readStorage(storageKeys.academyAnnouncements, academyAnnouncements);
}
export function saveAcademyAnnouncements(items) {
    return writeStorage(storageKeys.academyAnnouncements, items);
}
export function getAchievements() {
    return readStorage(storageKeys.achievements, achievements);
}
export function saveAchievements(items) {
    return writeStorage(storageKeys.achievements, items);
}
export function getCommunityProfiles() {
    return readStorage(storageKeys.communityProfiles, communityProfiles);
}
export function saveCommunityProfiles(items) {
    return writeStorage(storageKeys.communityProfiles, items);
}
export function getMentorshipRequests() {
    return readStorage(storageKeys.mentorshipRequests, mentorshipRequests);
}
export function saveMentorshipRequests(items) {
    return writeStorage(storageKeys.mentorshipRequests, items);
}
export function getInnovationProjects() {
    return readStorage(storageKeys.innovationProjects, innovationProjects);
}
export function saveInnovationProjects(items) {
    return writeStorage(storageKeys.innovationProjects, items);
}
export function getSafetyCases() {
    return readStorage(storageKeys.safetyCases, safetyCases);
}
export function saveSafetyCases(items) {
    return writeStorage(storageKeys.safetyCases, items);
}
export function getCounselingRequests() {
    return readStorage(storageKeys.counselingRequests, counselingRequests);
}
export function saveCounselingRequests(items) {
    return writeStorage(storageKeys.counselingRequests, items);
}
export function getAppointments() {
    return readStorage(storageKeys.appointments, appointments);
}
export function saveAppointments(items) {
    return writeStorage(storageKeys.appointments, items);
}
export function getMentorshipProgress() {
    return readStorage(storageKeys.mentorshipProgress, mentorshipProgress);
}
export function saveMentorshipProgress(items) {
    return writeStorage(storageKeys.mentorshipProgress, items);
}
export function getPlatformActivity() {
    return readStorage(storageKeys.platformActivity, platformActivity);
}
export function savePlatformActivity(items) {
    return writeStorage(storageKeys.platformActivity, items);
}
export function getUniversityProfile() {
    return readStorage(storageKeys.universityProfile, universityProfile);
}
export function saveUniversityProfile(items) {
    return writeStorage(storageKeys.universityProfile, items);
}
export function getCertificates() {
    return readStorage(storageKeys.certificates, certificates);
}
export function saveCertificates(items) {
    return writeStorage(storageKeys.certificates, items);
}
