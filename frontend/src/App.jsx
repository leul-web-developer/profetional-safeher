import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { ForgotPasswordPage, LoginPage, RegistrationPage, ResetPasswordPage, VerifyEmailPage } from "./auth/AuthPages";
import { getRoleDashboardPath } from "./auth/roles";
import { BrandLogo } from "./components/BrandLogo";
import "./auth/auth.css";

const AdminDashboardPage = lazy(() => import("./dashboards/admin/AdminDashboard").then((module) => ({ default: module.AdminDashboard })));
const MentorDashboardPage = lazy(() => import("./dashboards/mentor/MentorDashboard").then((module) => ({ default: module.MentorDashboard })));
const ProfilePage = lazy(() => import("./dashboard/Dashboard").then((module) => ({ default: module.ProfilePage })));
const StudentDashboardPage = lazy(() => import("./dashboards/student/StudentDashboard").then((module) => ({ default: module.StudentDashboard })));
const SuperAdminDashboardPage = lazy(() => import("./dashboards/super-admin/SuperAdminDashboard").then((module) => ({ default: module.SuperAdminDashboard })));
const HomePage = lazy(() => import("./home/HomePage").then((module) => ({ default: module.HomePage })));
const SafeHerModulePage = lazy(() => import("./pages/modules/SafeHerModules").then((module) => ({ default: module.SafeHerModulePage })));
const CommunitySpacePage = lazy(() => import("./pages/community/CommunityInnovationCenter").then((module) => ({ default: module.CommunitySpacePage })));
const PillarDetailPage = lazy(() => import("./pages/pillars/PillarPages").then((module) => ({ default: module.PillarDetailPage })));
const PillarsOverviewPage = lazy(() => import("./pages/pillars/PillarPages").then((module) => ({ default: module.PillarsOverviewPage })));

const dashboardRoutes = [
    { path: "/super-admin/dashboard", role: "SUPER_ADMIN", page: SuperAdminDashboardPage },
    { path: "/admin/dashboard", role: "ADMIN", page: AdminDashboardPage },
    { path: "/mentor/dashboard", role: "MENTOR", page: MentorDashboardPage },
    { path: "/student/dashboard", role: "STUDENT", page: StudentDashboardPage },
];

function NotFoundPage() {
    return (
        <main className="not-found-page">
            <BrandLogo variant="symbol" alt="" />
            <h1>Page not found</h1>
            <p>The SAFEHER page you requested does not exist.</p>
            <Link className="button button-primary" to="/">Back to home</Link>
        </main>
    );
}

function UnauthorizedPage() {
    return (
        <main className="not-found-page">
            <BrandLogo variant="symbol" alt="" />
            <h1>Unauthorized</h1>
            <p>Your demo account does not have access to this workspace.</p>
            <Link className="button button-primary" to="/login">Sign in with another account</Link>
        </main>
    );
}

function DashboardRedirect() {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    return <Navigate to={getRoleDashboardPath(user.role)} replace />;
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Suspense fallback={<main className="not-found-page">Loading SAFEHER...</main>}>
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/login/super-admin" element={<LoginPage loginRole="SUPER_ADMIN" />} />
                        <Route path="/login/admin" element={<LoginPage loginRole="ADMIN" />} />
                        <Route path="/login/mentor" element={<LoginPage loginRole="MENTOR" />} />
                        <Route path="/login/student" element={<LoginPage loginRole="STUDENT" />} />
                        <Route path="/register" element={<RegistrationPage />} />
                        <Route path="/verify-email" element={<VerifyEmailPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />
                        {dashboardRoutes.map(({ path, role, page: DashboardPage }) => (
                            <Route
                                key={path}
                                path={path}
                                element={<ProtectedRoute roles={[role]}><DashboardPage /></ProtectedRoute>}
                            />
                        ))}
                        <Route path="/dashboard/super-admin" element={<Navigate to="/super-admin/dashboard" replace />} />
                        <Route path="/dashboard/admin" element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="/dashboard/mentor" element={<Navigate to="/mentor/dashboard" replace />} />
                        <Route path="/dashboard/student" element={<Navigate to="/student/dashboard" replace />} />
                        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                        <Route path="/pillars" element={<ProtectedRoute><PillarsOverviewPage /></ProtectedRoute>} />
                        <Route path="/pillars/:pillarId" element={<ProtectedRoute><PillarDetailPage /></ProtectedRoute>} />
                        <Route path="/communities/:communityId/chat" element={<ProtectedRoute><CommunitySpacePage chat /></ProtectedRoute>} />
                        <Route path="/communities/:communityId" element={<ProtectedRoute><CommunitySpacePage /></ProtectedRoute>} />
                        <Route path="/modules/:moduleId" element={<ProtectedRoute><SafeHerModulePage /></ProtectedRoute>} />
                        <Route path="/unauthorized" element={<UnauthorizedPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </Suspense>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
