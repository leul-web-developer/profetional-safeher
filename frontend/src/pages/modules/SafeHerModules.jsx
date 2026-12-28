import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { getRoleDashboardPath } from "../../auth/roles";
import { BrandLogo } from "../../components/BrandLogo";
import { CommunityInnovationCenter } from "../community/CommunityInnovationCenter";
import { getAcademyAnnouncements, getAcademyPrograms, getAchievements, getCommunityProfiles, getCourseProgress, getCourses, getInnovationProjects, getMentorshipRequests, getNotifications, getOpportunities, getPosts, getSafetyCases, getScholarships, getSupportRequests, isCourseEnrolled, isPlatformModuleEnabled, saveAcademyAnnouncements, saveAcademyPrograms, saveAchievements, saveCommunityProfiles, saveInnovationProjects, saveMentorshipRequests, saveNotifications, saveCourses, saveOpportunities, savePosts, saveSafetyCases, saveScholarships, saveSupportRequests } from "../../services/data.service";
import { createLocalMediaPreview, openLocalMediaPreview, releaseLocalMediaPreview } from "../../services/media.service";
import { readStorage, storageKeys, writeStorage } from "../../services/storage.service";
import { getApplications, getUniversities, saveApplications } from "../../services/demoData.service";
import "./module.css";
const moduleNames = {
    learning: { title: "Learning & Empowerment", eyebrow: "MODULE 01", description: "Academic Excellence and the Women Empowerment Academy." },
    "academic-tutorials": { title: "Academic Excellence & Tutorials", eyebrow: "MODULE 01A", description: "Enroll in courses and review local demonstration resources." },
    "women-academy": { title: "Women Empowerment Academy", eyebrow: "MODULE 01B", description: "Build confidence, leadership and professional capability." },
    opportunities: { title: "Scholarships & Opportunities", eyebrow: "MODULE 02A", description: "Explore scholarships and submit demonstration applications." },
    careers: { title: "Employment & Career Gateway", eyebrow: "MODULE 02B", description: "Save and apply for jobs and internships locally." },
    community: { title: "Talented Female Students Community", eyebrow: "MODULE 03A", description: "Share posts, comments and encouragement with your community." },
    innovation: { title: "Women Innovation & Entrepreneurship", eyebrow: "MODULE 03B", description: "Present ideas and connect with innovation opportunities." },
    safety: { title: "Protection & Case Management", eyebrow: "MODULE 04A", description: "Create a local demonstration support request. Do not enter real confidential case details." },
    institutions: { title: "Government & Institutional Dashboards", eyebrow: "MODULE 04B", description: "Review aggregate institutional indicators and program coordination." },
};
const pillarLinks = [
    { title: "Learning & Empowerment", path: "/pillars/learning" },
    { title: "Opportunities & Careers", path: "/pillars/opportunities" },
    { title: "Community & Innovation", path: "/pillars/community" },
    { title: "Safety & Institutional Support", path: "/pillars/safety" },
];
function ModuleFrame({ moduleId }) {
    const { user } = useAuth();
    const module = moduleNames[moduleId] ?? moduleNames.learning;
    const dashboardPath = user ? getRoleDashboardPath(user.role) : "/login";
    return (_jsxs("main", { className: "module-page", children: [_jsxs("header", { className: "module-header", children: [_jsx(Link, { to: "/", "aria-label": "SAFEHER home", children: _jsx(BrandLogo, { variant: "dashboard", alt: "SAFEHER" }) }), user ? _jsx(Link, { className: "quiet-link", to: dashboardPath, children: "Dashboard" }) : _jsx(Link, { className: "quiet-link", to: "/login", children: "Sign in" })] }), _jsxs("nav", { className: "module-breadcrumb", "aria-label": "Breadcrumb", children: [_jsx(Link, { to: "/", children: "Home" }), _jsx("span", { "aria-hidden": "true", children: "/" }), _jsx(Link, { to: "/pillars", children: "Pillars" }), _jsx("span", { "aria-hidden": "true", children: "/" }), _jsx("span", { "aria-current": "page", children: module.title })] }), _jsxs("section", { className: "module-hero", children: [_jsx("p", { className: "eyebrow", children: module.eyebrow }), _jsx("h1", { children: module.title }), _jsx("p", { children: module.description })] }), _jsx("nav", { className: "module-nav", "aria-label": "SAFEHER pillars", children: pillarLinks.map((item) => _jsx(Link, { to: item.path, children: item.title }, item.path)) })] }));
}
function LearningSection({ academy = false }) {
    const { user } = useAuth();
    const [courses, setCourses] = useState(() => getCourses());
    const [department, setDepartment] = useState("Computer Science");
    const [year, setYear] = useState("1st Year");
    const [preview, setPreview] = useState(null);
    const [mediaError, setMediaError] = useState("");
    const [managerOpen, setManagerOpen] = useState(false);
    const [courseForm, setCourseForm] = useState({ code: "", title: "", department: "Computer Science", year: "1st Year", description: "", instructor: "", level: "Beginner" });
    const canManage = Boolean(user && ["SUPER_ADMIN", "ADMIN", "MENTOR"].includes(user.role));
    const departments = ["Computer Science", "Software Engineering", "Electrical and Computer Engineering", "Marketing Management", "Economics", "Law", "Medicine", "Other Departments"];
    const years = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other Years"];
    const visibleCourses = courses.filter((course) => course.department === department && course.year === year);

    function updateStudentCourse(id, progress) {
        if (user?.role !== "STUDENT" || !user.id) return;
        const next = getCourses().map((course) => course.id === id ? {
            ...course,
            enrolledStudentIds: [...new Set([...(Array.isArray(course.enrolledStudentIds) ? course.enrolledStudentIds : []), user.id])],
            progressByStudentId: { ...(course.progressByStudentId ?? {}), [user.id]: progress },
        } : course);
        if (!saveCourses(next)) {
            setMediaError("Course changes could not be saved because browser storage is unavailable or full.");
            return;
        }
        setCourses(next);
    }

    function previewFile(file) {
        setMediaError("");
        if (!file) return;
        createLocalMediaPreview(file).then((resource) => {
            if (preview) releaseLocalMediaPreview(preview);
            setPreview(resource);
        }).catch((error) => setMediaError(error instanceof Error ? error.message : "The file could not be previewed."));
    }

    function addCourse(event) {
        event.preventDefault();
        if (!courseForm.code.trim() || !courseForm.title.trim() || !courseForm.instructor.trim()) {
            setMediaError("Complete the course code, name, and instructor.");
            return;
        }
        const normalizedCode = courseForm.code.trim().toUpperCase();
        if (getCourses().some((course) => course.code?.trim().toUpperCase() === normalizedCode)) {
            setMediaError("A course with this code already exists.");
            return;
        }
        const next = [{
            id: crypto.randomUUID(),
            code: normalizedCode,
            title: courseForm.title.trim(),
            department: courseForm.department,
            year: courseForm.year,
            category: "Academic Excellence",
            instructor: courseForm.instructor.trim(),
            description: courseForm.description.trim() || "Mentor-created demonstration course.",
            level: courseForm.level,
            resourceType: "Both",
        }, ...getCourses()];
        if (!saveCourses(next)) {
            setMediaError("The course could not be saved because browser storage is unavailable or full.");
            return;
        }
        setCourses(next);
        setDepartment(courseForm.department);
        setYear(courseForm.year);
        setCourseForm({ code: "", title: "", department: "Computer Science", year: "1st Year", description: "", instructor: "", level: "Beginner" });
        setMediaError("");
    }

    return (
        <div className="module-content learning-experience">
            <div className="learning-selectors">
                <label>Department
                    <select value={department} onChange={(event) => setDepartment(event.target.value)}>
                        {departments.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
                <label>Academic year
                    <select value={year} onChange={(event) => setYear(event.target.value)}>
                        {years.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
            </div>
            {canManage && (
                <section className="dashboard-card learning-manager">
                    <button type="button" className="text-button" onClick={() => setManagerOpen((open) => !open)}>
                        {managerOpen ? "Close course manager" : "Manage demonstration courses"}
                    </button>
                    {managerOpen && (
                        <form className="compact-form" onSubmit={addCourse}>
                            <div className="form-grid">
                                <label>Course code<input value={courseForm.code} onChange={(event) => setCourseForm({ ...courseForm, code: event.target.value })} /></label>
                                <label>Course name<input value={courseForm.title} onChange={(event) => setCourseForm({ ...courseForm, title: event.target.value })} /></label>
                                <label>Department<select value={courseForm.department} onChange={(event) => setCourseForm({ ...courseForm, department: event.target.value })}>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
                                <label>Academic year<select value={courseForm.year} onChange={(event) => setCourseForm({ ...courseForm, year: event.target.value })}>{years.map((item) => <option key={item}>{item}</option>)}</select></label>
                                <label>Instructor or mentor<input value={courseForm.instructor} onChange={(event) => setCourseForm({ ...courseForm, instructor: event.target.value })} /></label>
                                <label>Level<select value={courseForm.level} onChange={(event) => setCourseForm({ ...courseForm, level: event.target.value })}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
                            </div>
                            <label>Course description<textarea value={courseForm.description} onChange={(event) => setCourseForm({ ...courseForm, description: event.target.value })} /></label>
                            <button className="button button-primary" type="submit">Add course locally</button>
                        </form>
                    )}
                </section>
            )}
            {mediaError && <p className="form-alert" role="alert">{mediaError}</p>}
            {preview && (
                <div className="resource-preview">
                    <strong>Temporary preview:</strong> {preview.name}
                    <button type="button" className="text-button" onClick={() => openLocalMediaPreview(preview)}>Open file</button>
                </div>
            )}
            {visibleCourses.length === 0 ? (
                <section className="dashboard-card"><h2>No courses listed</h2><p>No demonstration courses are currently available for this department and year.</p></section>
            ) : (
                <div className="content-grid">
                    {visibleCourses.map((course) => (
                        <article className="resource-card" key={course.id}>
                            <div className="resource-card-type">{course.code}</div>
                            <h2>{course.title}</h2>
                            <p>{course.description}</p>
                            <span className="resource-meta">{course.instructor} · {course.level}</span>
                            <div className="learning-resource-list">
                                <span>Video: {course.videoLabel ?? "Demo video resource"}</span>
                                <span>PDF: {course.pdfLabel ?? "Demo PDF material"}</span>
                            </div>
                            <div className="resource-actions">
                                {user?.role === "STUDENT" && <button type="button" className="button button-primary" onClick={() => updateStudentCourse(course.id, isCourseEnrolled(course, user.id) ? getCourseProgress(course, user.id) : 15)}>{isCourseEnrolled(course, user.id) ? "Continue course" : "Enroll locally"}</button>}
                                <label className="file-button">Preview PDF/video<input type="file" accept="video/*,.pdf" onChange={(event) => previewFile(event.target.files?.[0])} /></label>
                            </div>
                            {user?.role === "STUDENT" && isCourseEnrolled(course, user.id) && (
                                <>
                                    <div className="progress-bar"><span style={{ width: `${getCourseProgress(course, user.id)}%` }} /></div>
                                    <button type="button" className="text-button" onClick={() => updateStudentCourse(course.id, Math.min(100, getCourseProgress(course, user.id) + 10))}>Mark 10% progress</button>
                                </>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
function AcademySection() {
    const { user } = useAuth();
    const [programs, setPrograms] = useState(() => getAcademyPrograms());
    const [announcements] = useState(() => getAcademyAnnouncements());
    const [achievements, setAchievements] = useState(() => getAchievements());
    const [category, setCategory] = useState("All programs");
    const [achievementForm, setAchievementForm] = useState({ name: "", title: "", description: "" });
    const [achievementPhoto, setAchievementPhoto] = useState(null);
    const [formError, setFormError] = useState("");
    const canManage = Boolean(user && ["SUPER_ADMIN", "ADMIN", "MENTOR"].includes(user.role));
    const categories = ["All programs", "Leadership development", "Personal development", "Communication skills", "Entrepreneurship", "Financial literacy", "Career development", "Mentorship programs", "Training programs"];
    const userPrograms = programs.map((program) => {
        const record = { ...program };
        delete record.registered;
        return {
            ...record,
            registered: Boolean(user && Array.isArray(program.registeredUserIds) && program.registeredUserIds.includes(user.id)),
        };
    });
    const visiblePrograms = category === "All programs" ? userPrograms : userPrograms.filter((program) => program.category === category);

    function registerProgram(id) {
        if (!user) return;
        const next = programs.map((program) => {
            if (program.id !== id) return program;
            const record = { ...program };
            delete record.registered;
            const registeredUserIds = Array.isArray(program.registeredUserIds) ? program.registeredUserIds : [];
            const isRegistered = registeredUserIds.includes(user.id);
            return {
                ...record,
                registeredUserIds: isRegistered
                    ? registeredUserIds.filter((userId) => userId !== user.id)
                    : [...registeredUserIds, user.id],
            };
        });
        if (!saveAcademyPrograms(next)) {
            setFormError("Program registration could not be saved because browser storage is unavailable or full.");
            return;
        }
        setPrograms(next);
        setFormError("");
    }

    function chooseAchievementPhoto(file) {
        setFormError("");
        if (!file) return;
        createLocalMediaPreview(file).then((resource) => {
            if (achievementPhoto) releaseLocalMediaPreview(achievementPhoto);
            setAchievementPhoto(resource);
        }).catch((error) => setFormError(error instanceof Error ? error.message : "The achievement photo could not be previewed."));
    }

    function submitAchievement(event) {
        event.preventDefault();
        if (!achievementForm.name.trim() || !achievementForm.title.trim() || !achievementForm.description.trim()) {
            setFormError("Enter the student's name, achievement title, and description.");
            return;
        }
        const achievement = {
            id: crypto.randomUUID(),
            name: achievementForm.name.trim(),
            title: achievementForm.title.trim(),
            description: achievementForm.description.trim(),
            photoUrl: "",
            createdAt: new Date().toISOString(),
        };
        const next = [achievement, ...achievements];
        if (!saveAchievements(next)) {
            setFormError("The achievement could not be saved because browser storage is unavailable or full.");
            return;
        }
        setAchievements(next);
        setAchievementForm({ name: "", title: "", description: "" });
        setFormError("");
    }

    function removeAchievement(id) {
        if (!canManage) return;
        const next = achievements.filter((achievement) => achievement.id !== id);
        if (saveAchievements(next)) setAchievements(next);
    }

    return (
        <div className="module-content academy-experience">
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <section className="academy-announcements dashboard-card">
                <p className="eyebrow">ACADEMY ANNOUNCEMENTS</p>
                {announcements.map((item) => (
                    <article className="list-row" key={item.id}>
                        <div><strong>{item.title}</strong><p>{item.body}</p></div>
                        <span className="table-status">{item.date}</span>
                    </article>
                ))}
            </section>
            <div className="academy-toolbar">
                <label>Program area
                    <select value={category} onChange={(event) => setCategory(event.target.value)}>
                        {categories.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
            </div>
            <div className="content-grid">
                {visiblePrograms.map((program) => (
                    <article className="resource-card" key={program.id}>
                        <div className="resource-card-type">{program.type}</div>
                        <h2>{program.title}</h2>
                        <p>{program.description}</p>
                        <span className="resource-meta">{program.category} · {program.duration}</span>
                        <p><strong>Mentor:</strong> {program.mentor}</p>
                        <button type="button" className="button button-primary" onClick={() => registerProgram(program.id)}>
                            {program.registered ? "Registration saved" : "Register locally"}
                        </button>
                    </article>
                ))}
            </div>
            {visiblePrograms.length === 0 && <section className="dashboard-card"><h2>No programs in this area</h2><p>Select another academy program area.</p></section>}
            <section className="dashboard-card achievement-submission">
                <h2>Student achievement recognition</h2>
                <p>Submit a fictitious or approved student achievement for this local demonstration.</p>
                <form className="compact-form" onSubmit={submitAchievement}>
                    <div className="form-grid">
                        <label>Student name<input value={achievementForm.name} onChange={(event) => setAchievementForm({ ...achievementForm, name: event.target.value })} /></label>
                        <label>Achievement title<input value={achievementForm.title} onChange={(event) => setAchievementForm({ ...achievementForm, title: event.target.value })} /></label>
                    </div>
                    <label>Description<textarea value={achievementForm.description} onChange={(event) => setAchievementForm({ ...achievementForm, description: event.target.value })} /></label>
                    <label className="file-button">Choose achievement photo<input type="file" accept="image/*" onChange={(event) => chooseAchievementPhoto(event.target.files?.[0])} /></label>
                    {achievementPhoto && <div className="achievement-photo-preview"><img src={achievementPhoto.previewUrl} alt="Achievement preview" /><button type="button" className="text-button" onClick={() => openLocalMediaPreview(achievementPhoto)}>Open photo</button></div>}
                    <button className="button button-primary" type="submit">Publish achievement locally</button>
                </form>
            </section>
            <div className="achievement-grid">
                {achievements.map((achievement) => (
                    <article className="achievement-card" key={achievement.id}>
                        {achievement.photoUrl && <img src={achievement.photoUrl} alt={`${achievement.name} achievement`} />}
                        {!achievement.photoUrl && <div className="achievement-placeholder" aria-hidden="true">{achievement.name.slice(0, 1).toUpperCase()}</div>}
                        <h2>{achievement.title}</h2>
                        <strong>{achievement.name}</strong>
                        <p>{achievement.description}</p>
                        {canManage && <button type="button" className="text-button" onClick={() => removeAchievement(achievement.id)}>Remove achievement</button>}
                    </article>
                ))}
            </div>
        </div>
    );
}

function OpportunitySection({ careers = false }) {
    const { user } = useAuth();
    const [items, setItems] = useState(() => careers ? getOpportunities() : getScholarships());
    const [applications, setApplications] = useState(() => getApplications());
    const [savedIds, setSavedIds] = useState(() => {
        const saved = readStorage(storageKeys.savedListingsByUser, {});
        return saved && typeof saved === "object" && !Array.isArray(saved) && Array.isArray(saved[user?.id]) ? saved[user.id] : [];
    });
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedId, setSelectedId] = useState(null);
    const [managerOpen, setManagerOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState("");
    const [cv, setCv] = useState(() => {
        const profiles = readStorage(storageKeys.cvProfiles, {});
        const emptyProfile = { headline: "", qualifications: "", experience: "", links: "" };
        return profiles && typeof profiles === "object" && !Array.isArray(profiles) ? profiles[user?.id] ?? emptyProfile : emptyProfile;
    });
    const [cvSaved, setCvSaved] = useState("");
    const canManage = Boolean(user && ["SUPER_ADMIN", "ADMIN"].includes(user.role));
    const canApply = Boolean(user && user.role === "STUDENT");
    const visibleItems = items.map((item) => {
        const application = canApply ? applications.find((record) => record.opportunityId === item.id && record.studentId === user.id) : null;
        return {
            ...item,
            saved: Boolean(user && savedIds.includes(item.id)),
            ...(canApply ? { applied: Boolean(application), applicationStatus: application?.status ?? "Draft" } : {}),
        };
    });
    const categories = ["All", ...new Set(items.map((item) => careers ? item.category : item.category).filter(Boolean))];
    const filtered = visibleItems.filter((item) => {
        const haystack = `${item.title} ${item.description} ${careers ? item.organization : item.provider} ${careers ? item.category : item.category} ${careers ? item.location : item.location}`.toLowerCase();
        const matchesSearch = haystack.includes(search.trim().toLowerCase());
        const matchesCategory = category === "All" || item.category === category;
        return matchesSearch && matchesCategory;
    });
    const selected = visibleItems.find((item) => item.id === selectedId) ?? null;
    const emptyForm = careers
        ? { title: "", organization: "", employerProfile: "", category: "Technology", type: "Job", location: "", deadline: "", qualifications: "", instructions: "", description: "" }
        : { title: "", provider: "", university: "", category: "STEM", deadline: "", location: "", amount: "", funding: "", eligibility: "", academics: "", instructions: "", description: "" };
    const [form, setForm] = useState(emptyForm);

    function updateItem(id, patch) {
        const hasApplicationPatch = Object.prototype.hasOwnProperty.call(patch, "applied")
            || Object.prototype.hasOwnProperty.call(patch, "applicationStatus");
        const hasBookmarkPatch = Object.prototype.hasOwnProperty.call(patch, "saved");
        const listingPatch = { ...patch };
        delete listingPatch.applied;
        delete listingPatch.applicationStatus;
        delete listingPatch.saved;
        if (hasBookmarkPatch) {
            if (!user) return;
            const stored = readStorage(storageKeys.savedListingsByUser, {});
            const savedByUser = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
            const currentSavedIds = Array.isArray(savedByUser[user.id]) ? savedByUser[user.id] : savedIds;
            let nextSavedIds = currentSavedIds;
            if (patch.saved && !currentSavedIds.includes(id)) nextSavedIds = [...currentSavedIds, id];
            if (!patch.saved) nextSavedIds = currentSavedIds.filter((savedId) => savedId !== id);
            if (!writeStorage(storageKeys.savedListingsByUser, { ...savedByUser, [user.id]: nextSavedIds })) {
                setFormError("The bookmark could not be saved because browser storage is unavailable or full.");
                return;
            }
            setSavedIds(nextSavedIds);
        }
        if (hasApplicationPatch) {
            if (!canApply || !user) return;
            const currentApplications = getApplications();
            const existing = currentApplications.find((item) => item.opportunityId === id && item.studentId === user.id);
            if (!existing && !patch.applied) {
                setFormError("No application exists for this listing.");
                return;
            }
            const university = getUniversities().find((item) => item.name.toLowerCase() === (user.university ?? "").trim().toLowerCase());
            if (!existing && !university) {
                setFormError("Your account is not linked to a demo university, so this application cannot be recorded.");
                return;
            }
            const universityId = existing?.universityId ?? university?.id;
            if (!universityId) {
                setFormError("This application is missing its university relationship and cannot be updated.");
                return;
            }
            const nextApplication = {
                ...existing,
                id: existing?.id ?? crypto.randomUUID(),
                studentId: user.id,
                universityId,
                opportunityId: id,
                type: careers ? "Career" : "Scholarship",
                status: patch.applicationStatus ?? "Submitted",
                updatedAt: new Date().toISOString(),
            };
            const nextApplications = existing
                ? currentApplications.map((item) => item.id === existing.id ? nextApplication : item)
                : [nextApplication, ...currentApplications];
            if (!saveApplications(nextApplications)) {
                setFormError("The application could not be saved because browser storage is unavailable or full.");
                return;
            }
            setApplications(nextApplications);
        }
        if (Object.keys(listingPatch).length > 0) {
            const current = careers ? getOpportunities() : getScholarships();
            const next = current.map((item) => item.id === id ? { ...item, ...listingPatch } : item);
            const saved = careers ? saveOpportunities(next) : saveScholarships(next);
            if (!saved) {
                setFormError("The listing change could not be saved because browser storage is unavailable or full.");
                return;
            }
            setItems(next);
        }
        setFormError("");
    }

    function submitApplication(id) {
        updateItem(id, { applied: true, applicationStatus: "Submitted" });
    }

    function changeStatus(id, status) {
        updateItem(id, { applicationStatus: status });
    }

    function startEdit(item) {
        setEditingId(item.id);
        setForm({ ...emptyForm, ...item });
        setManagerOpen(true);
    }

    function saveListing(event) {
        event.preventDefault();
        if (!form.title.trim()) {
            setFormError("Enter a title.");
            return;
        }
        const existing = editingId ? (careers ? getOpportunities() : getScholarships()).find((item) => item.id === editingId) : null;
        const listingFields = { ...form };
        delete listingFields.applied;
        delete listingFields.applicationStatus;
        delete listingFields.saved;
        const record = editingId
            ? { ...existing, ...listingFields, id: editingId }
            : {
                ...listingFields,
                id: crypto.randomUUID(),
            };
        const current = careers ? getOpportunities() : getScholarships();
        const next = editingId ? current.map((item) => item.id === editingId ? record : item) : [record, ...current];
        const saved = careers ? saveOpportunities(next) : saveScholarships(next);
        if (!saved) {
            setFormError("The listing could not be saved because browser storage is unavailable or full.");
            return;
        }
        setItems(next);
        setEditingId(null);
        setForm(emptyForm);
        setFormError("");
    }

    function removeListing(id) {
        if (!canManage) return;
        if (getApplications().some((application) => application.opportunityId === id)) {
            setFormError("This listing has application records and cannot be removed.");
            return;
        }
        const current = careers ? getOpportunities() : getScholarships();
        const next = current.filter((item) => item.id !== id);
        if (careers ? saveOpportunities(next) : saveScholarships(next)) {
            setItems(next);
            if (selectedId === id) setSelectedId(null);
        }
    }

    function saveCv(event) {
        event.preventDefault();
        if (!user) return;
        const stored = readStorage(storageKeys.cvProfiles, {});
        const profiles = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
        if (writeStorage(storageKeys.cvProfiles, { ...profiles, [user.id]: cv })) {
            setCvSaved("CV profile saved locally.");
        } else {
            setCvSaved("The CV profile could not be saved.");
        }
    }

    return (
        <div className="module-content opportunity-experience">
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <div className="opportunity-toolbar">
                <label>Search
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={careers ? "Search jobs, employers or categories" : "Search scholarships or organizations"} />
                </label>
                <label>{careers ? "Job category" : "Scholarship category"}
                    <select value={category} onChange={(event) => setCategory(event.target.value)}>
                        {categories.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
            </div>
            {careers && canApply && (
                <section className="dashboard-card cv-profile">
                    <h2>CV and career profile</h2>
                    <form className="compact-form" onSubmit={saveCv}>
                        <label>Professional headline<input value={cv.headline} onChange={(event) => setCv({ ...cv, headline: event.target.value })} /></label>
                        <label>Qualifications<textarea value={cv.qualifications} onChange={(event) => setCv({ ...cv, qualifications: event.target.value })} /></label>
                        <label>Experience<textarea value={cv.experience} onChange={(event) => setCv({ ...cv, experience: event.target.value })} /></label>
                        <label>Portfolio or profile links<input value={cv.links} onChange={(event) => setCv({ ...cv, links: event.target.value })} /></label>
                        <button className="button button-primary" type="submit">Save CV profile</button>
                        {cvSaved && <p className="form-success" role="status">{cvSaved}</p>}
                    </form>
                </section>
            )}
            {canManage && (
                <section className="dashboard-card opportunity-manager">
                    <button type="button" className="text-button" onClick={() => { setManagerOpen((open) => !open); setEditingId(null); setForm(emptyForm); }}>
                        {managerOpen ? "Close listing manager" : careers ? "Manage employment listings" : "Manage scholarship listings"}
                    </button>
                    {managerOpen && (
                        <form className="compact-form" onSubmit={saveListing}>
                            <div className="form-grid">
                                <label>Title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
                                <label>{careers ? "Employer" : "Organization"}<input value={careers ? form.organization : form.provider} onChange={(event) => setForm(careers ? { ...form, organization: event.target.value } : { ...form, provider: event.target.value })} /></label>
                                <label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label>
                                {careers && <label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>Job</option><option>Internship</option><option>Volunteer</option></select></label>}
                                {!careers && <label>University<input value={form.university} onChange={(event) => setForm({ ...form, university: event.target.value })} /></label>}
                                <label>Location<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
                                <label>Deadline<input type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} /></label>
                                {careers ? (
                                    <>
                                        <label>Employer profile<input value={form.employerProfile} onChange={(event) => setForm({ ...form, employerProfile: event.target.value })} /></label>
                                        <label>Qualifications<input value={form.qualifications} onChange={(event) => setForm({ ...form, qualifications: event.target.value })} /></label>
                                    </>
                                ) : (
                                    <>
                                        <label>Funding<input value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
                                        <label>Eligibility<input value={form.eligibility} onChange={(event) => setForm({ ...form, eligibility: event.target.value })} /></label>
                                    </>
                                )}
                            </div>
                            <label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
                            <label>Application instructions<textarea value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} /></label>
                            <button className="button button-primary" type="submit">{editingId ? "Save listing" : "Create listing"}</button>
                        </form>
                    )}
                </section>
            )}
            {selected ? (
                <section className="opportunity-detail dashboard-card">
                    <button type="button" className="text-button" onClick={() => setSelectedId(null)}>← Back to results</button>
                    <div className="resource-card-type">{careers ? selected.type : selected.category}</div>
                    <h1>{selected.title}</h1>
                    <p>{selected.description}</p>
                    <dl className="opportunity-detail-grid">
                        <div><dt>{careers ? "Employer" : "Organization"}</dt><dd>{careers ? selected.organization : selected.provider}</dd></div>
                        {careers ? (
                            <>
                                <div><dt>Employer profile</dt><dd>{selected.employerProfile}</dd></div>
                                <div><dt>Qualifications</dt><dd>{selected.qualifications}</dd></div>
                                <div><dt>Career resources</dt><dd>{selected.careerResources?.join(", ") ?? "Career readiness resources"}</dd></div>
                            </>
                        ) : (
                            <>
                                <div><dt>University</dt><dd>{selected.university}</dd></div>
                                <div><dt>Eligibility</dt><dd>{selected.eligibility}</dd></div>
                                <div><dt>Academic requirements</dt><dd>{selected.academics}</dd></div>
                                <div><dt>Funding</dt><dd>{selected.funding ?? selected.amount}</dd></div>
                            </>
                        )}
                        <div><dt>Location</dt><dd>{selected.location}</dd></div>
                        <div><dt>Deadline</dt><dd>{selected.deadline}</dd></div>
                        <div><dt>Application instructions</dt><dd>{selected.instructions}</dd></div>
                    </dl>
                    <div className="resource-actions">
                        {canApply && <button type="button" className="button button-primary" onClick={() => submitApplication(selected.id)}>{selected.applied ? "Application submitted" : "Submit demonstration application"}</button>}
                        <button type="button" className="text-button" onClick={() => updateItem(selected.id, { saved: !selected.saved })}>{selected.saved ? "Remove bookmark" : "Bookmark"}</button>
                    </div>
                    {selected.applied && canApply && (
                        <label className="status-tracker">Application status
                            <select value={selected.applicationStatus ?? "Submitted"} onChange={(event) => changeStatus(selected.id, event.target.value)}>
                                {["Draft", "Submitted", "Under Review", "Accepted", "Rejected"].map((status) => <option key={status}>{status}</option>)}
                            </select>
                        </label>
                    )}
                    {canManage && (
                        <div className="resource-actions">
                            <button type="button" className="text-button" onClick={() => startEdit(selected)}>Edit listing</button>
                            <button type="button" className="text-button" onClick={() => removeListing(selected.id)}>Remove listing</button>
                        </div>
                    )}
                </section>
            ) : (
                <div className="opportunity-results">
                    <p className="resource-meta">{filtered.length} result(s)</p>
                    <div className="content-grid">
                        {filtered.map((item) => (
                            <article className="resource-card" key={item.id}>
                                <div className="resource-card-type">{careers ? item.type : item.category}</div>
                                <h2>{item.title}</h2>
                                <p>{item.description}</p>
                                <span className="resource-meta">{careers ? item.organization : item.provider} · {item.location}</span>
                                <p><strong>Deadline:</strong> {item.deadline}</p>
                                {item.applied && <p><strong>Status:</strong> {item.applicationStatus ?? "Submitted"}</p>}
                                <div className="resource-actions">
                                    <button type="button" className="button button-primary" onClick={() => setSelectedId(item.id)}>View details</button>
                                    <button type="button" className="text-button" onClick={() => updateItem(item.id, { saved: !item.saved })}>{item.saved ? "Bookmarked" : "Bookmark"}</button>
                                </div>
                            </article>
                        ))}
                    </div>
                    {filtered.length === 0 && <section className="dashboard-card"><h2>No matching listings</h2><p>Try another search or category.</p></section>}
                </div>
            )}
        </div>
    );
}
function InnovationSection() {
    const { user } = useAuth();
    const [projects, setProjects] = useState(() => getInnovationProjects());
    const [requests, setRequests] = useState(() => getMentorshipRequests());
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [status, setStatus] = useState("All");
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState("");
    const [preview, setPreview] = useState(null);
    const [form, setForm] = useState({ title: "", category: "Education Technology", description: "", status: "Draft" });
    const canManage = Boolean(user && ["SUPER_ADMIN", "ADMIN", "MENTOR"].includes(user.role));
    const canSubmit = Boolean(user);
    const categories = ["All", ...new Set(projects.map((project) => project.category).filter(Boolean))];
    const statuses = ["All", "Draft", "In Progress", "Ready for Showcase", "Completed"];
    const filtered = projects.filter((project) => {
        const matchesSearch = `${project.title} ${project.description} ${project.owner} ${project.category}`.toLowerCase().includes(search.trim().toLowerCase());
        const matchesCategory = category === "All" || project.category === category;
        const matchesStatus = status === "All" || project.status === status;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    function persistProjects(next) {
        if (!saveInnovationProjects(next)) {
            setFormError("The project could not be saved because browser storage is unavailable or full.");
            return false;
        }
        setProjects(next);
        setFormError("");
        return true;
    }

    function submitProject(event) {
        event.preventDefault();
        if (!form.title.trim() || !form.description.trim() || !user) {
            setFormError("Enter a project title and description.");
            return;
        }
        if (editingId) {
            persistProjects(projects.map((project) => project.id === editingId ? { ...project, ...form, title: form.title.trim(), description: form.description.trim() } : project));
            setEditingId(null);
        } else {
            persistProjects([{ id: crypto.randomUUID(), owner: user.fullName, title: form.title.trim(), category: form.category, description: form.description.trim(), status: form.status, resources: ["Entrepreneurship mentorship", "Innovation learning resources"], documentName: preview?.name ?? "" }, ...projects]);
        }
        setForm({ title: "", category: "Education Technology", description: "", status: "Draft" });
        setPreview(null);
    }

    function editProject(project) {
        setEditingId(project.id);
        setForm({ title: project.title, category: project.category, description: project.description, status: project.status });
    }

    function deleteProject(id) {
        const project = projects.find((item) => item.id === id);
        if (!canManage && project?.owner !== user?.fullName) return;
        persistProjects(projects.filter((project) => project.id !== id));
    }

    function requestMentorship(project) {
        if (!user) return;
        if (requests.some((request) => request.studentId === user.id && request.projectId === project.id)) return;
        const next = [{ id: crypto.randomUUID(), studentId: user.id, studentName: user.fullName, projectId: project.id, projectTitle: project.title, mentorName: "SAFEHER Innovation Mentor", status: "Requested", createdAt: new Date().toISOString() }, ...requests];
        if (saveMentorshipRequests(next)) {
            setRequests(next);
            saveNotifications([{ id: crypto.randomUUID(), title: "Project mentorship requested", body: project.title, createdAt: new Date().toISOString(), read: false }, ...getNotifications()]);
            setFormError("");
        } else {
            setFormError("The project mentorship request could not be saved.");
        }
    }

    function previewDocument(file) {
        if (!file) return;
        createLocalMediaPreview(file).then((resource) => {
            if (preview) releaseLocalMediaPreview(preview);
            setPreview(resource);
            setFormError("");
        }).catch((error) => setFormError(error instanceof Error ? error.message : "The file could not be previewed."));
    }

    return (
        <div className="module-content innovation-experience">
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <div className="community-toolbar">
                <label>Search projects<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects, owners or categories" /></label>
                <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Project status<select value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            {canSubmit && (
                <section className="create-post dashboard-card">
                    <h2>{editingId ? "Edit innovation project" : "Submit a business idea"}</h2>
                    <form className="compact-form" onSubmit={submitProject}>
                        <div className="form-grid">
                            <label>Project title<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
                            <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Education Technology</option><option>Financial Technology</option><option>Health and Wellbeing</option><option>Community Enterprise</option><option>Creative Industries</option></select></label>
                            <label>Project status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Draft</option><option>In Progress</option><option>Ready for Showcase</option><option>Completed</option></select></label>
                        </div>
                        <label>Project description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
                        <label className="file-button">Preview project image or document<input type="file" accept="image/*,.pdf" onChange={(event) => previewDocument(event.target.files?.[0])} /></label>
                        {preview && <div className="resource-preview">Temporary preview: {preview.name} <button type="button" className="text-button" onClick={() => openLocalMediaPreview(preview)}>Open preview</button></div>}
                        <div className="resource-actions">
                            <button className="button button-primary" type="submit">{editingId ? "Save project" : "Publish project"}</button>
                            {editingId && <button type="button" className="text-button" onClick={() => { setEditingId(null); setForm({ title: "", category: "Education Technology", description: "", status: "Draft" }); }}>Cancel edit</button>}
                        </div>
                    </form>
                </section>
            )}
            <div className="content-grid innovation-grid">
                {filtered.map((project) => (
                    <article className="resource-card" key={project.id}>
                        <div className="resource-card-type">{project.category}</div>
                        <h2>{project.title}</h2>
                        <p>{project.description}</p>
                        <span className="resource-meta">Owner: {project.owner}</span>
                        <p><strong>Status:</strong> {project.status}</p>
                        {project.documentName && <p><strong>Document:</strong> {project.documentName}</p>}
                        <p><strong>Resources:</strong> {(project.resources ?? []).join(", ")}</p>
                        {user?.role === "STUDENT" && <button type="button" className="button button-primary" disabled={requests.some((request) => request.studentId === user.id && request.projectId === project.id)} onClick={() => requestMentorship(project)}>{requests.some((request) => request.studentId === user.id && request.projectId === project.id) ? "Mentorship requested" : "Request project mentorship"}</button>}
                        {(canManage || project.owner === user?.fullName) && <div className="resource-actions"><button type="button" className="text-button" onClick={() => editProject(project)}>Edit project</button><button type="button" className="text-button" onClick={() => deleteProject(project.id)}>Delete project</button></div>}
                        {(canManage || project.owner === user?.fullName) && <label className="status-tracker">Project status<select value={project.status} onChange={(event) => persistProjects(projects.map((item) => item.id === project.id ? { ...item, status: event.target.value } : item))}><option>Draft</option><option>In Progress</option><option>Ready for Showcase</option><option>Completed</option></select></label>}
                    </article>
                ))}
            </div>
            {filtered.length === 0 && <section className="dashboard-card"><h2>No matching projects</h2><p>Try another search, category or project status.</p></section>}
        </div>
    );
}

function CommunitySection({ innovation = false }) {
    if (innovation) return <InnovationSection />;
    const { user } = useAuth();
    const [posts, setPosts] = useState(() => getPosts());
    const [profiles] = useState(() => getCommunityProfiles());
    const [achievements] = useState(() => getAchievements());
    const [requests, setRequests] = useState(() => getMentorshipRequests());
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All posts");
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState("");
    const canManageAll = Boolean(user && ["SUPER_ADMIN", "ADMIN"].includes(user.role));

    function persistPosts(next) {
        if (!savePosts(next)) {
            setFormError("The community change could not be saved.");
            return false;
        }
        setPosts(next);
        setFormError("");
        return true;
    }

    function addCommunityNotification(title, body) {
        const next = [{
            id: crypto.randomUUID(),
            title,
            body,
            createdAt: new Date().toISOString(),
            read: false,
        }, ...getNotifications()];
        saveNotifications(next);
    }

    function submitPost(event) {
        event.preventDefault();
        if (!title.trim() || !body.trim() || !user) {
            setFormError("Enter a title and post message.");
            return;
        }
        if (editingId) {
            persistPosts(posts.map((post) => post.id === editingId ? { ...post, title: title.trim(), body: body.trim(), updatedAt: new Date().toISOString() } : post));
            setEditingId(null);
        } else {
            const post = { id: crypto.randomUUID(), author: user.fullName, authorId: user.id, role: user.role, category: "Community", title: title.trim(), body: body.trim(), createdAt: new Date().toISOString(), likes: 0, likedBy: [], bookmarkedBy: [], comments: [] };
            persistPosts([post, ...posts]);
            addCommunityNotification("Community post published", post.title);
        }
        setTitle("");
        setBody("");
    }

    function editPost(post) {
        setEditingId(post.id);
        setTitle(post.title);
        setBody(post.body);
    }

    function deletePost(post) {
        if (!canManageAll && post.authorId !== user?.id) return;
        persistPosts(posts.filter((item) => item.id !== post.id));
    }

    function like(id) {
        if (!user) return;
        persistPosts(posts.map((post) => {
            if (post.id !== id) return post;
            const likedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
            const alreadyLiked = likedBy.includes(user.id);
            return {
                ...post,
                likedBy: alreadyLiked ? likedBy.filter((userId) => userId !== user.id) : [...likedBy, user.id],
                likes: Math.max(0, post.likes + (alreadyLiked ? -1 : 1)),
            };
        }));
    }

    function bookmark(id) {
        if (!user) return;
        persistPosts(posts.map((post) => {
            if (post.id !== id) return post;
            const bookmarkedBy = Array.isArray(post.bookmarkedBy) ? post.bookmarkedBy : [];
            const alreadyBookmarked = bookmarkedBy.includes(user.id);
            return {
                ...post,
                bookmarkedBy: alreadyBookmarked ? bookmarkedBy.filter((userId) => userId !== user.id) : [...bookmarkedBy, user.id],
            };
        }));
    }

    function comment(id, text) {
        if (!text.trim() || !user) return;
        persistPosts(posts.map((post) => post.id === id ? { ...post, comments: [...post.comments, { id: crypto.randomUUID(), author: user.fullName, body: text.trim(), createdAt: new Date().toISOString() }] } : post));
        addCommunityNotification("New community comment", `${user.fullName} added a comment.`);
    }

    function requestMentorship(profile) {
        if (!user) return;
        if (requests.some((request) => request.studentId === user.id && request.mentorId === profile.id)) return;
        const next = [{ id: crypto.randomUUID(), studentId: user.id, studentName: user.fullName, mentorId: profile.id, mentorName: profile.name, status: "Requested", createdAt: new Date().toISOString() }, ...requests];
        if (saveMentorshipRequests(next)) {
            setRequests(next);
            addCommunityNotification("Mentorship request sent", `Requested mentorship from ${profile.name}.`);
            setFormError("");
        } else {
            setFormError("The mentorship request could not be saved.");
        }
    }

    const filteredPosts = posts.filter((post) => {
        const matchesSearch = `${post.title} ${post.body} ${post.author}`.toLowerCase().includes(search.trim().toLowerCase());
        let matchesCategory = true;
        if (category === "Bookmarked") {
            matchesCategory = Boolean(user && Array.isArray(post.bookmarkedBy) && post.bookmarkedBy.includes(user.id));
        }
        else if (category !== "All posts") matchesCategory = post.category === category;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="module-content community-experience">
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <section className="community-profiles dashboard-card">
                <h2>Student and mentor profiles</h2>
                <div className="profile-chip-grid">
                    {profiles.map((profile) => (
                        <article className="profile-chip" key={profile.id}>
                            <strong>{profile.name}</strong>
                            <p>{profile.department} · {profile.role}</p>
                            <p>{profile.interests.join(", ")}</p>
                            {profile.role === "MENTOR" && user?.role === "STUDENT" && (
                                <button type="button" className="text-button" disabled={requests.some((request) => request.studentId === user.id && request.mentorId === profile.id)} onClick={() => requestMentorship(profile)}>{requests.some((request) => request.studentId === user.id && request.mentorId === profile.id) ? "Mentorship requested" : "Request mentorship"}</button>
                            )}
                        </article>
                    ))}
                </div>
            </section>
            <div className="community-toolbar">
                <label>Search community<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts or people" /></label>
                <label>Filter<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All posts</option><option>Bookmarked</option><option>Community</option></select></label>
            </div>
            <section className="create-post dashboard-card">
                <h2>{editingId ? "Edit community post" : "Start a community discussion"}</h2>
                <form onSubmit={submitPost} className="compact-form">
                    <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
                    <label>Post<textarea value={body} onChange={(event) => setBody(event.target.value)} /></label>
                    <div className="resource-actions">
                        <button className="button button-primary" type="submit">{editingId ? "Save post" : "Publish locally"}</button>
                        {editingId && <button type="button" className="text-button" onClick={() => { setEditingId(null); setTitle(""); setBody(""); }}>Cancel edit</button>}
                    </div>
                </form>
            </section>
            <div className="post-list">
                {filteredPosts.map((post) => {
                    const liked = Boolean(user && Array.isArray(post.likedBy) && post.likedBy.includes(user.id));
                    const bookmarked = Boolean(user && Array.isArray(post.bookmarkedBy) && post.bookmarkedBy.includes(user.id));
                    return (
                        <CommunityPostCard
                            post={{ ...post, liked, bookmarked }}
                            key={post.id}
                            onLike={() => like(post.id)}
                            onBookmark={() => bookmark(post.id)}
                            onComment={(text) => comment(post.id, text)}
                            onEdit={() => editPost(post)}
                            onDelete={() => deletePost(post)}
                            canEdit={Boolean(post.authorId === user?.id || canManageAll)}
                        />
                    );
                })}
            </div>
            {filteredPosts.length === 0 && <section className="dashboard-card"><h2>No matching posts</h2><p>Try another search or filter.</p></section>}
            {achievements.length > 0 && (
                <section className="dashboard-card community-achievements">
                    <h2>Community achievements</h2>
                    {achievements.map((item) => <article className="list-row" key={item.id}><div><strong>{item.title}</strong><p>{item.name} · {item.description}</p></div></article>)}
                </section>
            )}
        </div>
    );
}
function CommunityPostCard({ post, onLike, onBookmark, onComment, onEdit, onDelete, canEdit }) {
    const [comment, setComment] = useState("");
    return (
        <article className="post-card">
            <p className="resource-meta">{post.author} · {new Date(post.createdAt).toLocaleDateString()}</p>
            <h2>{post.title}</h2>
            <p>{post.body}</p>
            <div className="resource-actions">
                <button type="button" className={`text-button${post.liked ? " liked" : ""}`} onClick={onLike}>{post.liked ? "Liked" : "Like"} · {post.likes}</button>
                <button type="button" className="text-button" onClick={onBookmark}>{post.bookmarked ? "Bookmarked" : "Bookmark"}</button>
                {canEdit && <button type="button" className="text-button" onClick={onEdit}>Edit</button>}
                {canEdit && <button type="button" className="text-button" onClick={onDelete}>Delete</button>}
            </div>
            <div className="comments">{post.comments.map((item) => <p key={item.id}><strong>{item.author}:</strong> {item.body}</p>)}</div>
            <form className="comment-form" onSubmit={(event) => { event.preventDefault(); onComment(comment); setComment(""); }}>
                <input aria-label="Comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a supportive comment" />
                <button type="submit">Post</button>
            </form>
        </article>
    );
}
function SafetySection() {
    const { user } = useAuth();
    const [cases, setCases] = useState(() => getSafetyCases());
    const [category, setCategory] = useState("Learning support");
    const [summary, setSummary] = useState("");
    const [anonymous, setAnonymous] = useState(true);
    const [saveError, setSaveError] = useState("");
    const [createdRef, setCreatedRef] = useState("");
    const canManage = Boolean(user && ["SUPER_ADMIN", "ADMIN", "MENTOR"].includes(user.role));
    const canManageAllCases = Boolean(user && ["SUPER_ADMIN", "ADMIN"].includes(user.role));
    const categories = ["Learning support", "Academic wellbeing", "Community harassment", "Discrimination", "Referral information", "Other support"];
    const statuses = ["Received", "Under Review", "In Progress", "Resolved", "Closed"];

    const visibleCases = canManageAllCases
        ? cases
        : user?.role === "MENTOR"
            ? cases.filter((item) => item.assignedTo === user.fullName)
            : cases.filter((item) => item.ownerId === user?.id);

    function submitRequest(event) {
        event.preventDefault();
        if (!summary.trim()) {
            setSaveError("Enter a fictional or general support summary.");
            return;
        }
        const reference = `SH-${String(Date.now()).slice(-6)}`;
        const record = {
            id: crypto.randomUUID(),
            reference,
            ownerId: user?.id ?? "",
            ownerName: anonymous ? "Anonymous demonstration reporter" : user?.fullName ?? "Demonstration reporter",
            category,
            summary: summary.trim(),
            status: "Received",
            assignedTo: "",
            anonymous,
            createdAt: new Date().toISOString(),
        };
        const next = [record, ...cases];
        if (!saveSafetyCases(next)) {
            setSaveError("The demonstration case could not be saved. Browser storage is not a secure case system.");
            return;
        }
        setCases(next);
        setCreatedRef(reference);
        setSummary("");
        setSaveError("");
        const notifications = [{ id: crypto.randomUUID(), title: "Protection case received", body: `Demonstration case ${reference} was received.`, createdAt: new Date().toISOString(), read: false }, ...getNotifications()];
        saveNotifications(notifications);
    }

    function updateCase(id, patch) {
        if (!canManageAllCases && !(user?.role === "MENTOR" && cases.find((item) => item.id === id)?.assignedTo === user.fullName)) return;
        const next = cases.map((item) => item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item);
        if (!saveSafetyCases(next)) return;
        setCases(next);
        const updated = next.find((item) => item.id === id);
        if (patch.status && updated) {
            const notifications = [{ id: crypto.randomUUID(), title: "Case status updated", body: `${updated.reference}: ${patch.status}`, createdAt: new Date().toISOString(), read: false }, ...getNotifications()];
            saveNotifications(notifications);
        }
    }

    return (
        <div className="module-content safety-experience">
            <div className="safety-warning">
                <strong>Demonstration and privacy notice.</strong>
                <p>This interface is not an emergency reporting service. Do not enter real personal or confidential case details. Browser LocalStorage is not secure case storage.</p>
            </div>
            <section className="safety-guidance dashboard-card">
                <h2>Support resources and guidance</h2>
                <p>Use only fictional information. For immediate danger or an active emergency, contact local emergency or qualified support services outside this demonstration.</p>
            </section>
            <section className="dashboard-card support-form">
                <h2>Create demonstration support request</h2>
                {saveError && <p className="form-alert" role="alert">{saveError}</p>}
                {createdRef && <p className="form-success" role="status">Case reference: {createdRef}</p>}
                <form className="compact-form" onSubmit={submitRequest}>
                    <label><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} /> Submit anonymously in this demo</label>
                    <label>Case category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
                    <label>General summary<textarea required value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Use fictitious or general information only" /></label>
                    <button className="button button-primary" type="submit">Create local demonstration case</button>
                </form>
            </section>
            {visibleCases.length > 0 && (
                <section className="dashboard-card case-management">
                    <h2>{canManage ? "Case management" : "Your demonstration cases"}</h2>
                    {visibleCases.map((item) => (
                        <article className="case-card" key={item.id}>
                            <div>
                                <strong>{item.reference}</strong>
                                <p>{item.category} · {item.status}</p>
                                <p className="case-summary">{item.summary}</p>
                                {canManage && <p className="resource-meta">Assigned to: {item.assignedTo || "Unassigned"}</p>}
                            </div>
                            {canManage && (
                                <div className="case-controls">
                                    <label>Status<select value={item.status} onChange={(event) => updateCase(item.id, { status: event.target.value })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                                    {canManageAllCases && <label>Assigned role/person<select value={item.assignedTo} onChange={(event) => updateCase(item.id, { assignedTo: event.target.value })}><option value="">Unassigned</option><option value="Admin">Admin</option><option value="Super Admin">Super Admin</option><option value="Hana Alemu">Hana Alemu (Mentor)</option></select></label>}
                                </div>
                            )}
                        </article>
                    ))}
                </section>
            )}
        </div>
    );
}
function InstitutionsSection() {
    const { user } = useAuth();
    const [institution, setInstitution] = useState("All institutions");
    const [period, setPeriod] = useState("2027");
    const assignedUniversityId = getUniversities().find((item) => item.name === user?.university)?.id;
    const cases = getSafetyCases().filter((item) => user?.role !== "ADMIN" || item.universityId === assignedUniversityId);
    const canView = Boolean(user && ["SUPER_ADMIN", "ADMIN"].includes(user.role));

    if (!canView) {
        return (
            <div className="module-content">
                <section className="dashboard-card unauthorized-module">
                    <h1>Institutional access restricted</h1>
                    <p>This aggregate dashboard is available to Admin and Super Admin demonstration accounts only.</p>
                </section>
            </div>
        );
    }

    const allInstitutions = [
        { name: "Addis Ababa University", students: 420, mentors: 28, courses: 24, scholarships: 96, employment: 61, community: 142, innovation: 18 },
        { name: "Bahir Dar University", students: 310, mentors: 21, courses: 19, scholarships: 78, employment: 44, community: 96, innovation: 12 },
        { name: "Hawassa University", students: 245, mentors: 16, courses: 15, scholarships: 54, employment: 39, community: 73, innovation: 9 },
    ];
    const institutions = user.role === "ADMIN"
        ? allInstitutions.filter((item) => item.name === user.university)
        : allInstitutions;
    const selectedInstitution = user.role === "ADMIN" ? user.university : institution;
    const visible = selectedInstitution === "All institutions"
        ? institutions
        : institutions.filter((item) => item.name === selectedInstitution);
    const totals = visible.reduce((sum, item) => ({
        students: sum.students + item.students,
        mentors: sum.mentors + item.mentors,
        courses: sum.courses + item.courses,
        scholarships: sum.scholarships + item.scholarships,
        employment: sum.employment + item.employment,
        community: sum.community + item.community,
        innovation: sum.innovation + item.innovation,
    }), { students: 0, mentors: 0, courses: 0, scholarships: 0, employment: 0, community: 0, innovation: 0 });
    const aggregateCases = cases.length;

    return (
        <div className="module-content institutional-experience">
            <div className="institution-filters">
                <label>Institution<select value={selectedInstitution} onChange={(event) => setInstitution(event.target.value)}>{user.role === "SUPER_ADMIN" && <option>All institutions</option>}{institutions.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
                <label>Reporting period<select value={period} onChange={(event) => setPeriod(event.target.value)}><option>2027</option><option>2026</option><option>2025</option></select></label>
            </div>
            <div className="dashboard-stat-grid">
                <article className="dashboard-stat"><strong>{totals.students}</strong><span>Student participants</span></article>
                <article className="dashboard-stat"><strong>{totals.mentors}</strong><span>Mentors</span></article>
                <article className="dashboard-stat"><strong>{totals.courses}</strong><span>Learning programs</span></article>
                <article className="dashboard-stat"><strong>{totals.scholarships}</strong><span>Scholarship applications</span></article>
            </div>
            <div className="institution-chart-grid">
                <section className="dashboard-card"><h2>Participation overview</h2>{visible.map((item) => <div className="chart-row" key={item.name}><span>{item.name}</span><div className="chart-track"><span style={{ width: `${Math.min(100, item.students / 5)}%` }} /></div><strong>{item.students}</strong></div>)}</section>
                <section className="dashboard-card"><h2>Opportunity activity</h2><div className="chart-row"><span>Employment</span><div className="chart-track"><span style={{ width: `${Math.min(100, totals.employment)}%` }} /></div><strong>{totals.employment}</strong></div><div className="chart-row"><span>Community</span><div className="chart-track"><span style={{ width: `${Math.min(100, totals.community)}%` }} /></div><strong>{totals.community}</strong></div><div className="chart-row"><span>Innovation</span><div className="chart-track"><span style={{ width: `${Math.min(100, totals.innovation * 3)}%` }} /></div><strong>{totals.innovation}</strong></div></section>
            </div>
            <section className="dashboard-card institutional-report">
                <h2>Institutional report preview</h2>
                <p>{period} demonstration report for {selectedInstitution}. This preview contains aggregate indicators only.</p>
                <dl className="profile-details">
                    <div className="profile-detail"><dt>Learning programs</dt><dd>{totals.courses}</dd></div>
                    <div className="profile-detail"><dt>Scholarship applications</dt><dd>{totals.scholarships}</dd></div>
                    <div className="profile-detail"><dt>Employment activity</dt><dd>{totals.employment}</dd></div>
                    <div className="profile-detail"><dt>Safety cases</dt><dd>{aggregateCases} aggregate only</dd></div>
                </dl>
                <p className="resource-meta">No names, summaries, or confidential case details are included.</p>
            </section>
        </div>
    );
}
export function SafeHerModulePage() {
    const { moduleId = "learning" } = useParams();
    const { user } = useAuth();
    const knownModuleIds = [
        "learning", "academic-tutorials", "women-academy", "opportunities", "careers",
        "community", "innovation", "safety", "institutions",
    ];
    if (!knownModuleIds.includes(moduleId)) {
        return (
            <main className="not-found-page">
                <BrandLogo variant="symbol" alt="" />
                <h1>Service not found</h1>
                <p>The SAFEHER service page you requested does not exist.</p>
                <Link className="button button-primary" to="/pillars">Back to pillars</Link>
            </main>
        );
    }
    if (user?.role !== "SUPER_ADMIN" && !isPlatformModuleEnabled(moduleId)) {
        return (
            <main className="not-found-page">
                <BrandLogo variant="symbol" alt="" />
                <h1>Service temporarily unavailable</h1>
                <p>This service is currently disabled by the platform administrator.</p>
                <Link className="button button-primary" to="/pillars">Back to pillars</Link>
            </main>
        );
    }
    let content;
    if (moduleId === "academic-tutorials" || moduleId === "learning")
        content = _jsx(LearningSection, {});
    else if (moduleId === "women-academy")
        content = _jsx(AcademySection, {});
    else if (moduleId === "opportunities")
        content = _jsx(OpportunitySection, {});
    else if (moduleId === "careers")
        content = _jsx(OpportunitySection, { careers: true });
    else if (moduleId === "community")
        content = _jsx(CommunityInnovationCenter, {});
    else if (moduleId === "innovation")
        content = _jsx(CommunityInnovationCenter, { mode: "innovation" });
    else if (moduleId === "institutions")
        content = _jsx(InstitutionsSection, {});
    else
        content = _jsx(SafetySection, {});
    return (_jsxs(_Fragment, { children: [_jsx(ModuleFrame, { moduleId: moduleId }), content] }));
}
