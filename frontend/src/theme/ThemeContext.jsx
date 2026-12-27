import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
export const THEME_STORAGE_KEY = "safeher-theme";
const ThemeContext = createContext(null);
export function resolveThemePreference(value) {
    return value === "light" || value === "dark" || value === "system" ? value : "system";
}
function readSavedTheme() {
    try {
        return resolveThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
    }
    catch {
        return "system";
    }
}
export function getSystemTheme() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function")
        return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyThemeToDocument(theme) {
    if (typeof document === "undefined")
        return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor)
        themeColor.content = theme === "dark" ? "#17121F" : "#FFF8F0";
}
export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(readSavedTheme);
    const [systemTheme, setSystemTheme] = useState(getSystemTheme);
    const effectiveTheme = theme === "system" ? systemTheme : theme;
    const setTheme = useCallback((preference) => {
        setThemeState(preference);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, preference);
        }
        catch {
            // Theme selection remains active for the current page if storage is unavailable.
        }
    }, []);
    useEffect(() => {
        applyThemeToDocument(effectiveTheme);
    }, [effectiveTheme]);
    useEffect(() => {
        if (theme !== "system" || typeof window.matchMedia !== "function")
            return;
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const updateSystemTheme = (event) => {
            setSystemTheme(event.matches ? "dark" : "light");
        };
        setSystemTheme(mediaQuery.matches ? "dark" : "light");
        mediaQuery.addEventListener("change", updateSystemTheme);
        return () => mediaQuery.removeEventListener("change", updateSystemTheme);
    }, [theme]);
    const value = useMemo(() => ({ theme, effectiveTheme, setTheme }), [theme, effectiveTheme, setTheme]);
    return _jsx(ThemeContext.Provider, { value: value, children: children });
}
export function useTheme() {
    const value = useContext(ThemeContext);
    if (!value)
        throw new Error("useTheme must be used within ThemeProvider.");
    return value;
}
