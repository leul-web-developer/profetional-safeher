import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useTranslation } from "react-i18next";
import { BrandLogo } from "./BrandLogo";
import { PreferenceControls } from "./PreferenceControls";
import { resolveLanguage } from "../i18n";
export function LoadingState({ label }) {
    const { t } = useTranslation();
    return (_jsxs("main", { className: "feedback-page", children: [_jsx(PreferenceControls, { compact: true }), _jsx(BrandLogo, { variant: "symbol", alt: "" }), _jsx("p", { role: "status", children: label ?? t("common.loading") })] }));
}
export function ErrorState({ message, onRetry, }) {
    const { t, i18n } = useTranslation();
    return (_jsxs("section", { className: "feedback-card", role: "alert", children: [_jsx(PreferenceControls, { compact: true }), _jsx("h2", { children: t("common.requestFailed") }), _jsx("p", { children: message }), onRetry && (_jsx("button", { className: "button button-primary", type: "button", onClick: onRetry, children: t("common.tryAgain") })), resolveLanguage(i18n.resolvedLanguage ?? i18n.language) !== "en" && (_jsx("p", { className: "auth-translation-note", role: "note", children: t("settings.translationReview") }))] }));
}
export function EmptyState({ children }) {
    return _jsx("p", { className: "empty-state", children: children });
}
