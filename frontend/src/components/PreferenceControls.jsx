import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTranslation } from "react-i18next";
import { languageOptions, resolveLanguage } from "../i18n";
import { resolveThemePreference, useTheme } from "../theme/ThemeContext";
function GlobeIcon() {
    return (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "9" }), _jsx("path", { d: "M3.5 12h17M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" })] }));
}
function ThemeIcon({ theme }) {
    if (theme === "light") {
        return (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "4" }), _jsx("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" })] }));
    }
    if (theme === "dark") {
        return (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M20.2 15.1A8.8 8.8 0 0 1 8.9 3.8 8.9 8.9 0 1 0 20.2 15.1Z" }) }));
    }
    return (_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [_jsx("rect", { x: "3", y: "4", width: "18", height: "13", rx: "2" }), _jsx("path", { d: "M8 21h8m-4-4v4" })] }));
}
export function PreferenceControls({ compact = false }) {
    const { t, i18n } = useTranslation();
    const { theme, setTheme } = useTheme();
    const language = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);
    const className = compact ? "preference-controls is-compact" : "preference-controls";
    return (_jsxs("div", { className: className, children: [_jsxs("label", { className: "preference-control language-control", children: [_jsx(GlobeIcon, {}), _jsx("span", { className: "sr-only", children: t("settings.chooseLanguage") }), _jsx("select", { "aria-label": t("settings.chooseLanguage"), value: language, onChange: (event) => void i18n.changeLanguage(resolveLanguage(event.target.value)), children: languageOptions.map((option) => (_jsx("option", { value: option.code, children: option.nativeName }, option.code))) })] }), _jsxs("label", { className: "preference-control theme-control", children: [_jsx(ThemeIcon, { theme: theme }), _jsx("span", { className: "sr-only", children: t("settings.chooseTheme") }), _jsxs("select", { "aria-label": t("settings.chooseTheme"), value: theme, onChange: (event) => setTheme(resolveThemePreference(event.target.value)), children: [_jsx("option", { value: "system", children: t("settings.system") }), _jsx("option", { value: "light", children: t("settings.light") }), _jsx("option", { value: "dark", children: t("settings.dark") })] })] })] }));
}
