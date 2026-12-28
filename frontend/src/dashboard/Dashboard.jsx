import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { roleDashboardPaths } from "../auth/roles";
import { BrandLogo } from "../components/BrandLogo";
import { ensureDemoUsers } from "../services/auth.service";
import { getCourses, getNotifications, getScholarships, saveCourses, saveNotifications } from "../services/data.service";
import { readStorage, storageKeys, writeStorage } from "../services/storage.service";
const roleLabels = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    MENTOR: "Mentor",
    STUDENT: "Student",
};
const dashboardPaths = roleDashboardPaths;
const moduleLinks = [
    { name: "Learning & Empowerment", path: "/pillars/learning" },
    { name: "Opportunities & Careers", path: "/pillars/opportunities" },
    { name: "Community & Innovation", path: "/pillars/community" },
    { name: "Safety & Institutional Support", path: "/pillars/safety" },
];
function DashboardLayout({ title, subtitle, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const notifications = getNotifications();
    const unread = notifications.filter((item) => !item.read).length;
    if (!user)
        return null;
    function signOut() {
        logout();
        navigate("/", { replace: true });
    }
    function markRead() {
        saveNotifications(notifications.map((item) => ({ ...item, read: true })));
        setNotificationsOpen(false);
    }
    return (_jsxs("div", { className: "dashboard-shell", children: [_jsxs("aside", { className: `dashboard-sidebar${mobileOpen ? " is-open" : ""}`, children: [_jsx(Link, { className: "dashboard-brand", to: "/", "aria-label": "SAFEHER home", children: _jsx(BrandLogo, { variant: "sidebar", alt: "SAFEHER" }) }), _jsxs("p", { className: "sidebar-label", children: [roleLabels[user.role], " workspace"] }), _jsxs("nav", { className: "dashboard-nav", "aria-label": "Dashboard navigation", children: [_jsx(Link, { className: "dashboard-nav-link is-active", to: dashboardPaths[user.role], onClick: () => setMobileOpen(false), children: "Overview" }), moduleLinks.map((item) => _jsx(Link, { className: "dashboard-nav-link", to: item.path, onClick: () => setMobileOpen(false), children: item.name }, item.path)), _jsx(Link, { className: "dashboard-nav-link", to: "/profile", onClick: () => setMobileOpen(false), children: "Profile" })] }), _jsxs("div", { className: "sidebar-footer", children: [_jsx("span", { className: "sidebar-slogan", children: "Together We Rise. Together We Lead. Together We Are Safe." }), _jsx(Link, { to: "/", children: "Back to home" })] })] }), _jsxs("div", { className: "dashboard-main", children: [_jsxs("header", { className: "dashboard-header", children: [_jsxs("button", { className: "mobile-nav-toggle", type: "button", "aria-expanded": mobileOpen, onClick: () => setMobileOpen((open) => !open), children: [_jsx("span", { "aria-hidden": "true", children: "\u2630" }), _jsx("span", { className: "sr-only", children: "Toggle navigation" })] }), _jsxs("div", { className: "dashboard-header-title", children: ["SAFEHER / ", roleLabels[user.role]] }), _jsxs("div", { className: "dashboard-header-actions", children: [_jsxs("button", { className: "notification-button", type: "button", onClick: () => setNotificationsOpen((open) => !open), children: ["Notifications", unread > 0 && _jsx("span", { className: "notification-dot", children: unread })] }), _jsx(Link, { className: "profile-link-button", to: "/profile", children: user.fullName }), _jsx("button", { className: "text-button", type: "button", onClick: signOut, children: "Logout" })] })] }), notificationsOpen && (_jsxs("section", { className: "notification-popover", "aria-label": "Notifications", children: [_jsx("strong", { children: "Notifications" }), notifications.map((item) => _jsxs("p", { children: [_jsx("strong", { children: item.title }), _jsx("br", {}), item.body] }, item.id)), _jsx("button", { type: "button", className: "text-button", onClick: markRead, children: "Mark all read" })] })), _jsxs("main", { className: "dashboard-content", children: [_jsxs("div", { className: "dashboard-welcome", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "YOUR SAFEHER WORKSPACE" }), _jsx("h1", { children: title }), _jsx("p", { children: subtitle })] }), _jsx("span", { className: "account-status status-active", children: "ACTIVE" })] }), children] })] })] }));
}
function StatCards({ items }) {
    return _jsx("div", { className: "dashboard-stat-grid", children: items.map((item) => _jsxs("article", { className: "dashboard-stat", children: [_jsx("strong", { children: item.value }), _jsx("span", { children: item.label })] }, item.label)) });
}
function SuperAdminDashboard() {
    const users = ensureDemoUsers();
    const courses = getCourses();
    const [selectedRole, setSelectedRole] = useState("ALL");
    const visibleUsers = selectedRole === "ALL" ? users : users.filter((user) => user.role === selectedRole);
    return (_jsxs(DashboardLayout, { title: "Platform overview", subtitle: "Govern the SAFEHER platform and its institutional network.", children: [_jsx(StatCards, { items: [{ label: "Registered users", value: users.length }, { label: "Universities", value: 12 }, { label: "Active courses", value: courses.length }, { label: "Applications", value: 284 }] }), _jsxs("section", { className: "dashboard-card", children: [_jsxs("div", { className: "section-heading", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "PLATFORM USERS" }), _jsx("h2", { children: "User management" })] }), _jsxs("select", { "aria-label": "Filter users by role", value: selectedRole, onChange: (event) => setSelectedRole(event.target.value), children: [_jsx("option", { value: "ALL", children: "All roles" }), _jsx("option", { value: "SUPER_ADMIN", children: "Super Admin" }), _jsx("option", { value: "ADMIN", children: "Admin" }), _jsx("option", { value: "MENTOR", children: "Mentor" }), _jsx("option", { value: "STUDENT", children: "Student" })] })] }), _jsx(UserTable, { users: visibleUsers })] })] }));
}
function UserTable({ users }) {
    return (_jsx("div", { className: "table-wrap", children: _jsxs("table", { children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Name" }), _jsx("th", { children: "Email" }), _jsx("th", { children: "Role" }), _jsx("th", { children: "University" }), _jsx("th", { children: "Status" })] }) }), _jsx("tbody", { children: users.map((user) => _jsxs("tr", { children: [_jsx("td", { children: user.fullName }), _jsx("td", { children: user.email }), _jsx("td", { children: roleLabels[user.role] }), _jsx("td", { children: user.university }), _jsx("td", { children: _jsx("span", { className: "table-status", children: "Active" }) })] }, user.id)) })] }) }));
}
function AdminDashboard() {
    const users = ensureDemoUsers();
    const courses = getCourses();
    const scholarships = getScholarships();
    const [tab, setTab] = useState("users");
    return (_jsxs(DashboardLayout, { title: "Administration overview", subtitle: "Manage users, learning, scholarships and institutional reports.", children: [_jsx(StatCards, { items: [{ label: "Students", value: users.filter((user) => user.role === "STUDENT").length }, { label: "Mentors", value: users.filter((user) => user.role === "MENTOR").length }, { label: "Courses", value: courses.length }, { label: "Scholarships", value: scholarships.length }] }), _jsxs("div", { className: "dashboard-tabs", children: [_jsx("button", { type: "button", className: tab === "users" ? "active" : "", onClick: () => setTab("users"), children: "Users" }), _jsx("button", { type: "button", className: tab === "courses" ? "active" : "", onClick: () => setTab("courses"), children: "Courses" }), _jsx("button", { type: "button", className: tab === "scholarships" ? "active" : "", onClick: () => setTab("scholarships"), children: "Scholarships" })] }), tab === "users" && _jsxs("section", { className: "dashboard-card", children: [_jsx("h2", { children: "Student and mentor management" }), _jsx(UserTable, { users: users.filter((user) => user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") })] }), tab === "courses" && _jsxs("section", { className: "dashboard-card", children: [_jsx("h2", { children: "Course catalog" }), courses.map((course) => _jsxs("article", { className: "list-row", children: [_jsxs("div", { children: [_jsx("strong", { children: course.title }), _jsxs("p", { children: [course.category, " \u00B7 ", course.instructor] })] }), _jsx("span", { className: "table-status", children: course.resourceType })] }, course.id))] }), tab === "scholarships" && _jsxs("section", { className: "dashboard-card", children: [_jsx("h2", { children: "Scholarship catalog" }), scholarships.map((item) => _jsxs("article", { className: "list-row", children: [_jsxs("div", { children: [_jsx("strong", { children: item.title }), _jsxs("p", { children: [item.provider, " \u00B7 Deadline ", item.deadline] })] }), _jsx("span", { className: "table-status", children: item.applied ? "Applied" : "Open" })] }, item.id))] })] }));
}
function MentorDashboard() {
    const [courses, setCourses] = useState(() => getCourses());
    const [form, setForm] = useState({ title: "", category: "Academic Excellence", description: "" });
    const [created, setCreated] = useState("");
    function addCourse(event) {
        event.preventDefault();
        if (!form.title.trim())
            return;
        const course = { id: crypto.randomUUID(), title: form.title.trim(), category: form.category, instructor: "Hana Alemu", description: form.description.trim() || "Mentor-created learning resource.", level: "Beginner", resourceType: "Both", enrolled: false, progress: 0 };
        const next = [course, ...courses];
        setCourses(next);
        saveCourses(next);
        setForm({ title: "", category: "Academic Excellence", description: "" });
        setCreated("Tutorial created and saved locally.");
    }
    return (_jsxs(DashboardLayout, { title: "Mentorship overview", subtitle: "Manage tutorials, resources and assigned student progress.", children: [_jsx(StatCards, { items: [{ label: "Assigned students", value: 18 }, { label: "Tutorials", value: courses.length }, { label: "Average progress", value: "68%" }, { label: "Community posts", value: 7 }] }), _jsxs("div", { className: "dashboard-card-grid", children: [_jsxs("section", { className: "dashboard-card", children: [_jsx("h2", { children: "Create tutorial" }), created && _jsx("p", { className: "form-success", role: "status", children: created }), _jsxs("form", { className: "compact-form", onSubmit: addCourse, children: [_jsxs("label", { children: ["Title", _jsx("input", { value: form.title, onChange: (event) => setForm({ ...form, title: event.target.value }) })] }), _jsxs("label", { children: ["Category", _jsxs("select", { value: form.category, onChange: (event) => setForm({ ...form, category: event.target.value }), children: [_jsx("option", { children: "Academic Excellence" }), _jsx("option", { children: "Women Empowerment Academy" }), _jsx("option", { children: "Career Gateway" })] })] }), _jsxs("label", { children: ["Description", _jsx("textarea", { value: form.description, onChange: (event) => setForm({ ...form, description: event.target.value }) })] }), _jsx("button", { className: "button button-primary", type: "submit", children: "Create tutorial" })] })] }), _jsxs("section", { className: "dashboard-card", children: [_jsx("h2", { children: "Learning resources" }), courses.map((course) => _jsxs("article", { className: "list-row", children: [_jsxs("div", { children: [_jsx("strong", { children: course.title }), _jsx("p", { children: course.category })] }), _jsx(Link, { className: "text-button", to: `/modules/academic-tutorials?course=${course.id}`, children: "Open" })] }, course.id))] })] })] }));
}
function StudentDashboard() {
    const courses = getCourses();
    const scholarships = getScholarships();
    const enrolled = courses.filter((course) => course.enrolled).length;
    const applied = scholarships.filter((item) => item.applied).length;
    return (_jsxs(DashboardLayout, { title: "Your learning journey", subtitle: "Continue courses, explore opportunities and stay connected.", children: [_jsx(StatCards, { items: [{ label: "Enrolled courses", value: enrolled }, { label: "Scholarships applied", value: applied }, { label: "Saved resources", value: 3 }, { label: "Unread notifications", value: getNotifications().filter((item) => !item.read).length }] }), _jsxs("div", { className: "dashboard-card-grid", children: [_jsxs("section", { className: "dashboard-card", children: [_jsxs("div", { className: "section-heading", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "CONTINUE LEARNING" }), _jsx("h2", { children: "Academic tutorials" })] }), _jsx(Link, { className: "text-button", to: "/modules/academic-tutorials", children: "Browse" })] }), courses.slice(0, 3).map((course) => _jsxs("article", { className: "progress-row", children: [_jsxs("div", { children: [_jsx("strong", { children: course.title }), _jsx("span", { children: course.category })] }), _jsx("div", { className: "progress-bar", children: _jsx("span", { style: { width: `${course.progress}%` } }) })] }, course.id))] }), _jsxs("section", { className: "dashboard-card", children: [_jsxs("div", { className: "section-heading", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "NEXT STEP" }), _jsx("h2", { children: "Recommended opportunities" })] }), _jsx(Link, { className: "text-button", to: "/modules/opportunities", children: "Explore" })] }), scholarships.map((item) => _jsxs("article", { className: "list-row", children: [_jsxs("div", { children: [_jsx("strong", { children: item.title }), _jsx("p", { children: item.deadline })] }), _jsx(Link, { className: "text-button", to: "/modules/opportunities", children: "View" })] }, item.id))] })] })] }));
}
export function SuperAdminDashboardPage() { return _jsx(SuperAdminDashboard, {}); }
export function AdminDashboardPage() { return _jsx(AdminDashboard, {}); }
export function MentorDashboardPage() { return _jsx(MentorDashboard, {}); }
export function StudentDashboardPage() { return _jsx(StudentDashboard, {}); }
export function ProfilePage() {
    const { user, updateProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState("");
    const [profileError, setProfileError] = useState("");
    const [imageError, setImageError] = useState("");
    const [profileImage, setProfileImage] = useState(() => {
        if (!user)
            return "";
        return readStorage(storageKeys.profileImage, {})[user.id] ?? "";
    });
    const [form, setForm] = useState(() => ({ fullName: user?.fullName ?? "", phoneNumber: user?.phoneNumber ?? "", university: user?.university ?? "", department: user?.department ?? "" }));
    const initials = useMemo(() => form.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(), [form.fullName]);
    if (!user)
        return null;
    function submit(event) {
        event.preventDefault();
        const canEditAffiliation = user.role === "STUDENT" || user.role === "MENTOR";
        const values = canEditAffiliation
            ? Object.values(form)
            : [form.fullName, form.phoneNumber];
        if (values.some((value) => !value.trim())) {
            setProfileError("Complete all profile fields before saving.");
            return;
        }
        const updates = {
            fullName: form.fullName.trim(),
            phoneNumber: form.phoneNumber.trim(),
            ...(canEditAffiliation ? {
                university: form.university.trim(),
                department: form.department.trim(),
            } : {}),
        };
        const next = updateProfile(updates);
        if (!next) {
            setProfileError("The profile could not be saved.");
            return;
        }
        setSaved("Profile saved locally.");
        setProfileError("");
        setEditing(false);
    }
    function chooseImage(file) {
        if (!user)
            return;
        setImageError("");
        if (!file)
            return;
        if (!file.type.startsWith("image/")) {
            setImageError("Choose an image file.");
            return;
        }
        if (file.size > 1_500_000) {
            setImageError("Choose an image smaller than 1.5 MB for LocalStorage.");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== "string")
                return;
            const images = readStorage(storageKeys.profileImage, {});
            const next = { ...images, [user.id]: reader.result };
            if (!writeStorage(storageKeys.profileImage, next)) {
                setImageError("The image could not be stored because browser storage is full.");
                return;
            }
            setProfileImage(reader.result);
            setSaved("Profile image saved locally.");
        };
        reader.onerror = () => setImageError("The image could not be read.");
        reader.readAsDataURL(file);
    }
    const canEditAffiliation = user.role === "STUDENT" || user.role === "MENTOR";
    return (
        <main className="profile-page">
            <header className="profile-page-header">
                <Link to={dashboardPaths[user.role]}><BrandLogo variant="dashboard" alt="SAFEHER" /></Link>
                <Link className="quiet-link" to={dashboardPaths[user.role]}>Back to dashboard</Link>
            </header>
            <section className="profile-page-content">
                <p className="eyebrow">YOUR PROFILE</p>
                <h1>{user.fullName}</h1>
                <p className="profile-lead">{roleLabels[user.role]} · {user.university}</p>
                {saved && <p className="form-success" role="status">{saved}</p>}
                {profileError && <p className="form-alert" role="alert">{profileError}</p>}
                {editing ? (
                    <form className="profile-edit-form" onSubmit={submit}>
                        <div className="form-grid">
                            <label>Full name<input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
                            <label>Phone<input value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })} /></label>
                            <label>University<input value={form.university} readOnly={!canEditAffiliation} onChange={(event) => setForm({ ...form, university: event.target.value })} /></label>
                            <label>Department<input value={form.department} readOnly={!canEditAffiliation} onChange={(event) => setForm({ ...form, department: event.target.value })} /></label>
                        </div>
                        <button className="button button-primary" type="submit">Save profile</button>
                    </form>
                ) : (
                    <>
                        {profileImage
                            ? <img className="profile-image-preview" src={profileImage} alt={`${user.fullName} profile preview`} />
                            : <div className="profile-avatar-large">{initials}</div>}
                        <label className="file-button profile-image-button">Choose profile image
                            <input type="file" accept="image/*" onChange={(event) => chooseImage(event.target.files?.[0])} />
                        </label>
                        {imageError && <p className="form-alert" role="alert">{imageError}</p>}
                        <dl className="profile-details">
                            <div className="profile-detail"><dt>Email</dt><dd>{user.email}</dd></div>
                            <div className="profile-detail"><dt>Phone</dt><dd>{user.phoneNumber}</dd></div>
                            <div className="profile-detail"><dt>University</dt><dd>{user.university}</dd></div>
                            <div className="profile-detail"><dt>Department</dt><dd>{user.department}</dd></div>
                            <div className="profile-detail"><dt>Role</dt><dd>{roleLabels[user.role]}</dd></div>
                        </dl>
                        <button className="button button-primary" type="button" onClick={() => { setProfileError(""); setEditing(true); }}>Edit profile</button>
                    </>
                )}
            </section>
        </main>
    );
}
