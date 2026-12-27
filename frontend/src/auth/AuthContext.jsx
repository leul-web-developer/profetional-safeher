import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getSession, loginDemo, logoutDemo, registerDemo, updateDemoProfile } from "../services/auth.service";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => getSession());
    const login = useCallback(async (email, password, rememberMe = false) => {
        const session = await loginDemo(email, password, rememberMe);
        setUser(session);
        return session;
    }, []);
    const register = useCallback(async (input) => {
        const session = await registerDemo(input);
        setUser(session);
        return session;
    }, []);
    const logout = useCallback(() => {
        logoutDemo();
        setUser(null);
    }, []);
    const updateProfile = useCallback((updates) => {
        if (!user)
            return null;
        const next = updateDemoProfile(user.id, updates);
        if (next)
            setUser(next);
        return next;
    }, [user]);
    const value = useMemo(() => ({ user, login, register, logout, updateProfile }), [user, login, register, logout, updateProfile]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuth() {
    const value = useContext(AuthContext);
    if (!value)
        throw new Error("useAuth must be used within AuthProvider.");
    return value;
}
