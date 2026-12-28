export const roleDashboardPaths = {
    SUPER_ADMIN: "/super-admin/dashboard",
    ADMIN: "/admin/dashboard",
    MENTOR: "/mentor/dashboard",
    STUDENT: "/student/dashboard",
};

export const roleLoginLinks = [
    { role: "SUPER_ADMIN", label: "Super Admin Login", path: "/login/super-admin" },
    { role: "ADMIN", label: "Admin Login", path: "/login/admin" },
    { role: "MENTOR", label: "Mentor Login", path: "/login/mentor" },
    { role: "STUDENT", label: "Student/User Login", path: "/login/student" },
];

export function getRoleDashboardPath(role) {
    if (typeof role !== "string") return "/login";
    return roleDashboardPaths[role.toUpperCase()] ?? "/login";
}
