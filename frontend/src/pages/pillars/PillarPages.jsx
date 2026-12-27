import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { BrandLogo } from "../../components/BrandLogo";
import "./pillar.css";

const pillars = {
    learning: {
        number: "PILLAR 01",
        title: "Learning & Empowerment",
        description: "Build knowledge, confidence, and leadership through academic and empowerment resources.",
        services: [
            { title: "Academic Excellence & Tutorials", description: "Enroll in courses, review resources, and track local learning progress.", path: "/modules/academic-tutorials" },
            { title: "Women Empowerment Academy", description: "Explore leadership, confidence, and professional capability resources.", path: "/modules/women-academy" },
        ],
    },
    opportunities: {
        number: "PILLAR 02",
        title: "Opportunities & Careers",
        description: "Discover scholarships and career opportunities that support your next step.",
        services: [
            { title: "Scholarships & Opportunities", description: "Review scholarships and record demonstration applications.", path: "/modules/opportunities" },
            { title: "Employment & Career Gateway", description: "Save and apply for jobs and internships in the local demonstration.", path: "/modules/careers" },
        ],
    },
    community: {
        number: "PILLAR 03",
        title: "Community & Innovation",
        description: "Connect with peers, share ideas, and contribute to an innovative learning community.",
        services: [
            { title: "Talented Female Students Community", description: "Publish posts, add comments, and share encouragement.", path: "/modules/community" },
            { title: "Women Innovation & Entrepreneurship", description: "Share innovation and entrepreneurship ideas with the community.", path: "/modules/innovation" },
        ],
    },
    safety: {
        number: "PILLAR 04",
        title: "Safety & Institutional Support",
        description: "Access demonstration support workflows and institutional coordination resources.",
        services: [
            { title: "Protection & Case Management", description: "Create and retain a fictitious local demonstration support request.", path: "/modules/safety" },
            { title: "Government & Institutional Dashboards", description: "Review aggregate mock institutional indicators and coordination data.", path: "/modules/institutions" },
        ],
    },
};

const pillarCards = Object.entries(pillars).map(([id, pillar]) => ({ id, ...pillar }));

export function PillarsOverviewPage() {
    const { user } = useAuth();
    const dashboardPath = user ? {
        SUPER_ADMIN: "/dashboard/super-admin",
        ADMIN: "/dashboard/admin",
        MENTOR: "/dashboard/mentor",
        STUDENT: "/dashboard/student",
    }[user.role] : "/login";

    return (
        <main className="pillar-page">
            <header className="pillar-header">
                <Link to="/" aria-label="SAFEHER home">
                    <BrandLogo variant="dashboard" alt="SAFEHER" />
                </Link>
                <Link className="quiet-link" to={dashboardPath}>Dashboard</Link>
            </header>
            <nav className="pillar-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Pillars</span>
            </nav>
            <section className="pillar-hero">
                <p className="eyebrow">SAFEHER ECOSYSTEM</p>
                <h1>Explore the four pillars</h1>
                <p>Choose a pillar to access its two SAFEHER services.</p>
            </section>
            <div className="pillar-grid">
                {pillarCards.map((pillar) => (
                    <article className="pillar-card" key={pillar.id}>
                        <p className="resource-meta">{pillar.number}</p>
                        <h2>{pillar.title}</h2>
                        <p>{pillar.description}</p>
                        <Link className="button button-primary" to={`/pillars/${pillar.id}`}>View pillar</Link>
                    </article>
                ))}
            </div>
        </main>
    );
}

export function PillarDetailPage() {
    const { pillarId } = useParams();
    const pillar = pillars[pillarId];
    const { user } = useAuth();

    if (!pillar) {
        return <Navigate to="/pillars" replace />;
    }

    const dashboardPath = user ? {
        SUPER_ADMIN: "/dashboard/super-admin",
        ADMIN: "/dashboard/admin",
        MENTOR: "/dashboard/mentor",
        STUDENT: "/dashboard/student",
    }[user.role] : "/login";

    return (
        <main className="pillar-page">
            <header className="pillar-header">
                <Link to="/" aria-label="SAFEHER home">
                    <BrandLogo variant="dashboard" alt="SAFEHER" />
                </Link>
                <Link className="quiet-link" to={dashboardPath}>Dashboard</Link>
            </header>
            <nav className="pillar-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span aria-hidden="true">/</span>
                <Link to="/pillars">Pillars</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{pillar.title}</span>
            </nav>
            <section className="pillar-hero">
                <p className="eyebrow">{pillar.number}</p>
                <h1>{pillar.title}</h1>
                <p>{pillar.description}</p>
            </section>
            <nav className="pillar-nav" aria-label="SAFEHER pillars">
                {pillarCards.map((item) => (
                    <Link className={item.id === pillarId ? "active" : ""} to={`/pillars/${item.id}`} key={item.id}>
                        {item.title}
                    </Link>
                ))}
            </nav>
            <div className="pillar-service-grid">
                {pillar.services.map((service) => (
                    <article className="pillar-service-card" key={service.path}>
                        <h2>{service.title}</h2>
                        <p>{service.description}</p>
                        <Link className="button button-primary" to={service.path}>Open service</Link>
                    </article>
                ))}
            </div>
        </main>
    );
}
