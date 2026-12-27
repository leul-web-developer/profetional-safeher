import { jsx as _jsx } from "react/jsx-runtime";
const logoPaths = {
    full: "/brand/safeher-full.svg",
    symbol: "/brand/safeher-symbol.svg",
    header: "/brand/safeher-header.svg",
    login: "/brand/safeher-full.svg",
    registration: "/brand/safeher-full.svg",
    dashboard: "/brand/safeher-dashboard.svg",
    sidebar: "/brand/safeher-dashboard.svg",
};
export function BrandLogo({ variant = "header", className = "", alt = "SAFEHER — Together We Rise. Together We Lead. Together We Are Safe.", }) {
    const classes = ["brand-logo", `brand-logo-${variant}`, className].filter(Boolean).join(" ");
    return _jsx("img", { className: classes, src: logoPaths[variant], alt: alt });
}
