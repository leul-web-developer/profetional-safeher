import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { PreferenceControls } from "../components/PreferenceControls";
import { roleLoginLinks } from "../auth/roles";
import { resolveLanguage } from "../i18n";
import "./home.css";
const navigation = [
    { key: "nav.home", href: "#home" },
    { key: "nav.modules", href: "/pillars" },
    { key: "nav.scholarships", href: "#scholarships" },
    { key: "nav.support", href: "#protection" },
    { key: "nav.mentorship", href: "#mentorship" },
    { key: "nav.about", href: "#about" },
];
const heroFeatures = [
    { key: "academic", icon: "book" },
    { key: "scholarships", icon: "cap" },
    { key: "leadership", icon: "people" },
    { key: "protection", icon: "shield" },
];
const galleryImages = [
    { image: "professional-01.png", key: "healthcare" },
    { image: "professional-02.png", key: "studentVoices" },
    { image: "professional-03.png", key: "students" },
    { image: "professional-04.png", key: "lecturers" },
    { image: "professional-05.png", key: "researchers" },
    { image: "professional-06.png", key: "leaders" },
    { image: "professional-07.png", key: "entrepreneurs" },
    { image: "professional-08.png", key: "engineers" },
];
const modules = [
    { id: "academics", number: "01", key: "academics", tone: "lilac" },
    { id: "mentorship", number: "02", key: "community", tone: "rose" },
    { id: "scholarships", number: "03", key: "scholarships", tone: "gold" },
    { id: "innovation", number: "04", key: "innovation", tone: "peach" },
    { id: "protection-module", number: "05", key: "protection", tone: "rose" },
    { id: "academy", number: "06", key: "academy", tone: "lilac" },
    { id: "careers", number: "07", key: "careers", tone: "gold" },
    { id: "institutions", number: "08", key: "institutions", tone: "peach" },
];
const impactMetrics = [
    "universities",
    "users",
    "mentors",
    "scholarships",
];
function FeatureIcon({ name }) {
    const paths = {
        book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Zm0 13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8",
        cap: "m2 9 10-5 10 5-10 5L2 9Zm4 2.5V16c2.8 2.4 9.2 2.4 12 0v-4.5M22 9v6",
        people: "M16 20v-1.5a4.5 4.5 0 0 0-4.5-4.5h-3A4.5 4.5 0 0 0 4 18.5V20m6-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.5a4 4 0 0 1 0 7.7m2 3.3a4.5 4.5 0 0 1 4 4.5V20",
        shield: "M12 3 20 6v5.5c0 5-3.4 8.3-8 10.5-4.6-2.2-8-5.5-8-10.5V6l8-3Zm-3.5 9 2.3 2.3 4.8-5",
    };
    return (_jsx("svg", { className: "feature-icon-svg", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: paths[name], stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.8" }) }));
}
const portalLabels = {
    SUPER_ADMIN: "Super Admin Portal",
    ADMIN: "Admin Portal",
    MENTOR: "Mentor Portal",
    STUDENT: "Student/User Portal",
};
function HomePageContent() {
    const { t, i18n } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);
    const selectedLanguage = resolveLanguage(i18n.resolvedLanguage ?? i18n.language);
    function closeMenu() {
        setMenuOpen(false);
    }
    return (_jsxs("div", { className: "site-shell", children: [_jsxs("header", { className: "site-header", children: [_jsx(Link, { className: "brand-link", to: "/", "aria-label": "SAFEHER home", children: _jsx(BrandLogo, { variant: "header", alt: "SAFEHER \u2014 Together We Rise. Together We Lead. Together We Are Safe." }) }), _jsxs("button", { className: "mobile-menu-toggle", type: "button", "aria-expanded": menuOpen, "aria-controls": "primary-navigation", onClick: () => setMenuOpen((open) => !open), children: [_jsx("span", { className: "sr-only", children: "Toggle main navigation" }), _jsx("span", { "aria-hidden": "true", children: menuOpen ? "×" : "☰" })] }), _jsxs("nav", { id: "primary-navigation", className: `main-nav${menuOpen ? " is-open" : ""}`, "aria-label": t("nav.home"), children: [navigation.map((item, index) => (_jsx("a", { className: index === 0 ? "nav-link is-current" : "nav-link", href: item.href, "aria-current": index === 0 ? "page" : undefined, onClick: closeMenu, children: t(item.key) }, item.key))), _jsx("a", { className: "nav-link mobile-report-link", href: "#protection", onClick: closeMenu, children: t("nav.report") }), _jsx(PreferenceControls, {})] }), _jsxs("div", { className: "site-header-actions", children: [_jsxs("a", { className: "header-report", href: "#protection", children: [_jsx("span", { "aria-hidden": "true", children: "\u2661" }), " ", t("nav.report")] }), _jsxs(Link, { className: "header-login", to: "/login", children: [_jsx("span", { className: "login-label-long", children: t("nav.joinLogin") }), _jsx("span", { className: "login-label-short", children: t("nav.login") })] })] })] }), _jsxs("main", { id: "home", children: [_jsxs("section", { className: "hero-section", "aria-labelledby": "hero-title", children: [_jsx("div", { className: "hero-backdrop-shape shape-one", "aria-hidden": "true" }), _jsx("div", { className: "hero-backdrop-shape shape-two", "aria-hidden": "true" }), _jsxs("div", { className: "hero-inner", children: [_jsxs("div", { className: "hero-copy", children: [_jsxs("p", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-mark", "aria-hidden": "true", children: "\u2726" }), " ", t("home.heroEyebrow")] }), _jsxs("h1", { id: "hero-title", children: [_jsxs("span", { className: "hero-heading-line", children: [t("home.titleFirst"), " "] }), _jsxs("span", { className: "hero-heading-line", children: [t("home.titleSecond"), " "] }), _jsx("span", { className: "hero-heading-line", children: _jsx("em", { children: t("home.titleThird") }) })] }), _jsx("p", { className: "hero-slogan", children: t("home.slogan") }), _jsx("p", { className: "hero-description", children: t("home.description") }), _jsxs("div", { className: "hero-actions", children: [_jsxs("a", { className: "button button-primary", href: "#modules", children: [t("home.explore"), " ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] }), _jsxs("a", { className: "button button-outline", href: "#protection", children: [_jsx("span", { "aria-hidden": "true", children: "\u2661" }), " ", t("home.immediateSupport")] })] }), _jsxs("div", { className: "hero-pillars", "aria-label": t("home.focusAreas"), children: [_jsx("span", { children: t("home.education") }), _jsx("span", { children: t("home.empowerment") }), _jsx("span", { children: t("home.safety") }), _jsx("span", { children: t("home.opportunity") })] })] }), _jsxs("div", { className: "hero-visual", children: [_jsx("div", { className: "hero-orbit orbit-outer", "aria-hidden": "true" }), _jsx("div", { className: "hero-orbit orbit-inner", "aria-hidden": "true" }), _jsx("div", { className: "hero-photo-wrap", children: _jsx("img", { className: "hero-photo", src: "/images/homepage/graduate-hero.png", alt: t("home.heroImageAlt"), fetchPriority: "high" }) }), _jsx("div", { className: "hero-feature-stack", children: heroFeatures.map((feature) => (_jsxs("div", { className: "hero-feature-card", children: [_jsx("span", { className: "hero-feature-icon", children: _jsx(FeatureIcon, { name: feature.icon }) }), _jsxs("span", { children: [_jsx("strong", { children: t(`home.features.${feature.key}.title`) }), _jsx("small", { children: t(`home.features.${feature.key}.detail`) })] })] }, feature.key))) }), _jsx("span", { className: "hero-sparkle sparkle-one", "aria-hidden": "true", children: "\u2726" }), _jsx("span", { className: "hero-sparkle sparkle-two", "aria-hidden": "true", children: "\u2727" })] })] })] }), _jsxs("section", { className: "future-section", "aria-labelledby": "future-title", children: [_jsxs("div", { className: "section-title section-title-centered", children: [_jsx("span", { className: "title-rule", "aria-hidden": "true" }), _jsxs("div", { children: [_jsx("h2", { id: "future-title", children: t("home.futureTitle") }), _jsx("p", { children: t("home.futureSubtitle") })] }), _jsx("span", { className: "title-rule", "aria-hidden": "true" })] }), _jsx("div", { className: "future-gallery", children: galleryImages.map((item) => (_jsxs("figure", { className: "future-card", children: [_jsx("img", { src: `/images/homepage/${item.image}`, alt: t(`home.gallery.${item.key}.alt`), loading: "lazy", decoding: "async" }), _jsx("figcaption", { children: t(`home.gallery.${item.key}.caption`) })] }, item.image))) }), _jsx("p", { className: "gallery-note", children: t("home.galleryNote") })] }), _jsxs("section", { className: "about-section", id: "about", "aria-labelledby": "about-title", children: [_jsx("div", { className: "about-mark", "aria-hidden": "true", children: "SH" }), _jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: t("home.aboutEyebrow") }), _jsx("h2", { id: "about-title", children: t("home.aboutTitle") }), _jsx("p", { children: t("home.aboutDescription") })] }), _jsxs(Link, { className: "text-arrow-link", to: "/register", children: [t("home.joinCommunity"), " ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] }), _jsxs("section", { className: "modules-section section-wrap", id: "modules", "aria-labelledby": "modules-title", children: [_jsxs("div", { className: "section-heading", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: t("home.modulesEyebrow") }), _jsx("h2", { id: "modules-title", children: t("home.modulesTitle") })] }), _jsx("p", { children: t("home.modulesDescription") })] }), _jsx("div", { className: "module-grid", children: modules.map((module) => (_jsxs("article", { className: `module-card tone-${module.tone}`, id: module.id, children: [_jsx("span", { className: "module-number", children: module.number }), _jsx("span", { className: "module-arrow", "aria-hidden": "true", children: "\u2197" }), _jsx("h3", { children: t(`home.modules.${module.key}.title`) }), _jsx("p", { children: t(`home.modules.${module.key}.description`) })] }, module.id))) }), _jsxs("p", { className: "module-note", children: [t("home.moduleLoginLead"), " ", _jsx(Link, { to: "/login", children: t("nav.joinLogin") }), ". ", t("home.moduleLoginTrail")] })] }), _jsxs("section", { className: "protection-section", id: "protection", "aria-labelledby": "protection-title", children: [_jsx("span", { className: "protection-symbol", "aria-hidden": "true", children: "\u2661" }), _jsxs("div", { className: "protection-copy", children: [_jsx("p", { className: "eyebrow", children: t("home.protectionEyebrow") }), _jsx("h2", { id: "protection-title", children: t("home.protectionTitle") }), _jsx("p", { children: t("home.protectionBody") })] }), _jsxs("a", { className: "button button-light", href: "#protection-notice", children: [t("home.supportNoticeLink"), " ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] }), _jsxs("section", { className: "impact-section", id: "impact", "aria-labelledby": "impact-title", children: [_jsxs("div", { className: "impact-intro", children: [_jsx("p", { className: "eyebrow", children: t("home.impactEyebrow") }), _jsx("h2", { id: "impact-title", children: t("home.impactTitle") }), _jsx("p", { children: t("home.impactDescription") })] }), _jsx("div", { className: "impact-grid", children: impactMetrics.map((metric) => (_jsxs("div", { className: "impact-metric", children: [_jsx("span", { className: "impact-value", "aria-label": t("home.metricUnavailable"), children: "\u2014" }), _jsx("strong", { children: t(`home.metrics.${metric}`) }), _jsx("small", { children: t("home.metricUnavailable") })] }, metric))) })] }), _jsxs("section", { className: "about-platform section-wrap", "aria-labelledby": "about-platform-title", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: t("home.ecosystemEyebrow") }), _jsx("h2", { id: "about-platform-title", children: t("home.ecosystemTitle") })] }), _jsxs("p", { children: [t("home.ecosystemDescription"), " ", _jsx("a", { href: "#modules", children: t("home.platformModules") }), " ", t("home.orSee"), " ", _jsx("a", { href: "#scholarships", children: t("home.scholarshipOpportunities") }), "."] })] })] }), _jsxs("footer", { className: "site-footer", children: [_jsxs("div", { className: "footer-main", children: [_jsxs("div", { className: "footer-brand-column", children: [_jsx(Link, { className: "footer-logo-tile", to: "/", "aria-label": "SAFEHER home", children: _jsx(BrandLogo, { variant: "header", alt: t("common.slogan") }) }), _jsx("p", { children: t("home.footerAbout") }), _jsx("span", { className: "footer-social-note", children: t("home.socialPending") })] }), _jsxs("div", { className: "footer-link-column", children: [_jsx("h2", { children: t("home.quickLinks") }), _jsx("a", { href: "#home", children: t("nav.home") }), _jsx("a", { href: "#modules", children: t("home.footerModules") }), _jsx("a", { href: "#scholarships", children: t("nav.scholarships") }), _jsx("a", { href: "#mentorship", children: t("nav.mentorship") })] }), _jsxs("div", { className: "footer-link-column", children: [_jsx("h2", { children: t("home.academicResources") }), _jsx("a", { href: "#academics", children: t("home.learningTutorials") }), _jsx("a", { href: "#scholarships", children: t("home.opportunities") }), _jsx("a", { href: "#academy", children: t("home.modules.academy.title") }), _jsx("a", { href: "#careers", children: t("home.modules.careers.title") })] }), _jsxs("div", { className: "footer-link-column", children: [_jsx("h2", { children: t("home.supportHeading") }), _jsx("a", { href: "#protection", children: t("home.reportIncident") }), _jsx("a", { href: "#privacy-policy", children: t("home.privacyPolicy") }), _jsx("a", { href: "#terms-of-service", children: t("home.terms") }), _jsx("a", { href: "#protection-notice", children: t("home.supportNotice") })] }), _jsx("p", { className: "footer-slogan", children: t("common.slogan") })] }), _jsxs("div", { className: "footer-notices", children: [_jsxs("div", { id: "protection-notice", children: [_jsx("strong", { children: t("home.supportNoticeTitle") }), _jsx("p", { children: t("home.supportNoticeBody") })] }), _jsxs("div", { id: "privacy-policy", children: [_jsx("strong", { children: t("home.privacyTitle") }), _jsx("p", { children: t("home.privacyBody") })] }), _jsxs("div", { id: "terms-of-service", children: [_jsx("strong", { children: t("home.termsTitle") }), _jsx("p", { children: t("home.termsBody") })] })] }), _jsxs("div", { className: "footer-bottom", children: [_jsxs("span", { children: ["\u00A9 ", new Date().getFullYear(), " SAFEHER. ", t("home.copyright")] }), _jsx("span", { children: t("home.footerSignoff") }), selectedLanguage !== "en" && _jsx("span", { className: "translation-review", children: t("settings.translationReview") })] })] })] }));
}
function HomePage() {
    return (_jsxs(_Fragment, { children: [
        _jsxs("nav", {
            className: "portal-entry-strip",
            "aria-label": "SAFEHER role portals",
            style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "12px", padding: "16px 24px", background: "var(--surface-secondary)", borderBottom: "1px solid var(--border-subtle)" },
            children: [
                _jsx("strong", { children: "Choose your portal:" }),
                roleLoginLinks.map((item) => _jsx(Link, {
                    className: "button button-outline",
                    to: item.path,
                    children: portalLabels[item.role],
                }, item.role)),
            ],
        }),
        _jsx(HomePageContent, {}),
    ] }));
}
export { HomePage };
