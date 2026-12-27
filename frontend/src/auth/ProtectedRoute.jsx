import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
export function ProtectedRoute({ children, roles }) {
    const { user } = useAuth();
    const location = useLocation();
    const normalizeRole = (role) => role?.toUpperCase();
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location.pathname } });
    if (roles && !roles.map(normalizeRole).includes(normalizeRole(user.role)))
        return _jsx(Navigate, { to: "/unauthorized", replace: true });
    return children;
}
