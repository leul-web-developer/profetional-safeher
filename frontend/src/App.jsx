import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { ForgotPasswordPage, LoginPage, RegistrationPage, ResetPasswordPage, VerifyEmailPage, } from "./auth/AuthPages";
import { BrandLogo } from "./components/BrandLogo";
const AdminDashboardPage = lazy(() => import("./dashboards/admin/AdminDashboard").then((module) => ({ default: module.AdminDashboard })));
const MentorDashboardPage = lazy(() => import("./dashboards/mentor/MentorDashboard").then((module) => ({ default: module.MentorDashboard })));
const ProfilePage = lazy(() => import("./dashboard/Dashboard").then((module) => ({ default: module.ProfilePage })));
const StudentDashboardPage = lazy(() => import("./dashboards/student/StudentDashboard").then((module) => ({ default: module.StudentDashboard })));
const SuperAdminDashboardPage = lazy(() => import("./dashboards/super-admin/SuperAdminDashboard").then((module) => ({ default: module.SuperAdminDashboard })));
const HomePage = lazy(() => import("./home/HomePage").then((module) => ({ default: module.HomePage })));
const SafeHerModulePage = lazy(() => import("./pages/modules/SafeHerModules").then((module) => ({ default: module.SafeHerModulePage })));
const PillarDetailPage = lazy(() => import("./pages/pillars/PillarPages").then((module) => ({ default: module.PillarDetailPage })));
const PillarsOverviewPage = lazy(() => import("./pages/pillars/PillarPages").then((module) => ({ default: module.PillarsOverviewPage })));
import { useAuth } from "./auth/AuthContext";
import "./auth/auth.css";
function NotFoundPage() {
    return (_jsxs("main", { className: "not-found-page", children: [_jsx(BrandLogo, { variant: "symbol", alt: "" }), _jsx("h1", { children: "Page not found" }), _jsx("p", { children: "The SAFEHER page you requested does not exist." }), _jsx(Link, { className: "button button-primary", to: "/", children: "Back to home" })] }));
}
function UnauthorizedPage() {
    return (_jsxs("main", { className: "not-found-page", children: [_jsx(BrandLogo, { variant: "symbol", alt: "" }), _jsx("h1", { children: "Unauthorized" }), _jsx("p", { children: "Your demo account does not have access to this workspace." }), _jsx(Link, { className: "button button-primary", to: "/login", children: "Sign in with another account" })] }));
}
function DashboardRedirect() {
    const { user } = useAuth();
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true });
    const role = user.role?.toUpperCase();
    const path = {
        SUPER_ADMIN: "/dashboard/super-admin",
        ADMIN: "/dashboard/admin",
        MENTOR: "/dashboard/mentor",
        STUDENT: "/dashboard/student",
    }[role];
    return _jsx(Navigate, { to: path, replace: true });
}
function App() {
    return (_jsx(BrowserRouter, { children: _jsx(AuthProvider, { children: _jsx(Suspense, { fallback: _jsx("main", { className: "not-found-page", children: "Loading SAFEHER..." }), children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(HomePage, {}) }), _jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsx(Route, { path: "/register", element: _jsx(RegistrationPage, {}) }), _jsx(Route, { path: "/verify-email", element: _jsx(VerifyEmailPage, {}) }), _jsx(Route, { path: "/forgot-password", element: _jsx(ForgotPasswordPage, {}) }), _jsx(Route, { path: "/reset-password", element: _jsx(ResetPasswordPage, {}) }), _jsx(Route, { path: "/dashboard", element: _jsx(ProtectedRoute, { children: _jsx(DashboardRedirect, {}) }) }), _jsx(Route, { path: "/dashboard/super-admin", element: _jsx(ProtectedRoute, { roles: ["SUPER_ADMIN"], children: _jsx(SuperAdminDashboardPage, {}) }) }), _jsx(Route, { path: "/dashboard/admin", element: _jsx(ProtectedRoute, { roles: ["ADMIN"], children: _jsx(AdminDashboardPage, {}) }) }), _jsx(Route, { path: "/dashboard/mentor", element: _jsx(ProtectedRoute, { roles: ["MENTOR"], children: _jsx(MentorDashboardPage, {}) }) }), _jsx(Route, { path: "/dashboard/student", element: _jsx(ProtectedRoute, { roles: ["STUDENT"], children: _jsx(StudentDashboardPage, {}) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { children: _jsx(ProfilePage, {}) }) }), _jsx(Route, { path: "/pillars", element: _jsx(ProtectedRoute, { children: _jsx(PillarsOverviewPage, {}) }) }), _jsx(Route, { path: "/pillars/:pillarId", element: _jsx(ProtectedRoute, { children: _jsx(PillarDetailPage, {}) }) }), _jsx(Route, { path: "/modules/:moduleId", element: _jsx(ProtectedRoute, { children: _jsx(SafeHerModulePage, {}) }) }), _jsx(Route, { path: "/unauthorized", element: _jsx(UnauthorizedPage, {}) }), _jsx(Route, { path: "*", element: _jsx(NotFoundPage, {}) })] }) }) }) }));
}
export default App;
