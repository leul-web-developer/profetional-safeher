import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { BrandLogo } from "../../components/BrandLogo";
import { getNotifications, saveNotifications } from "../../services/data.service";

export function RoleDashboardLayout({ eyebrow, title, subtitle, navItems, accent, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const notifications = getNotifications();
    const unread = notifications.filter((item) => !item.read).length;

    if (!user) return null;

    function signOut() {
        logout();
        navigate("/", { replace: true });
    }

    function markRead() {
        saveNotifications(notifications.map((item) => ({ ...item, read: true })));
        setNotificationsOpen(false);
    }

    return (
        <div className={`role-dashboard role-${accent}`}>
            <aside className={`role-sidebar${mobileOpen ? " is-open" : ""}`}>
                <Link className="dashboard-brand" to="/" aria-label="SAFEHER home">
                    <BrandLogo variant="sidebar" alt="SAFEHER" />
                </Link>
                <p className="role-sidebar-label">{eyebrow}</p>
                <nav className="role-dashboard-nav" aria-label={`${eyebrow} navigation`}>
                    {navItems.map((item) => (
                        <Link className="role-dashboard-nav-link" to={item.path} key={item.key ?? item.path}>
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="role-sidebar-footer">
                    <span>Together We Rise. Together We Lead. Together We Are Safe.</span>
                    <Link to="/">Back to home</Link>
                </div>
            </aside>
            <div className="role-dashboard-main">
                <header className="role-dashboard-header">
                    <button className="role-mobile-toggle" type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
                        <span aria-hidden="true">☰</span>
                        <span className="sr-only">Toggle navigation</span>
                    </button>
                    <div className="role-header-title">SAFEHER / {eyebrow}</div>
                    <div className="role-header-actions">
                        <button type="button" className="role-notification-button" onClick={() => setNotificationsOpen((open) => !open)}>
                            Notifications {unread > 0 && <span>{unread}</span>}
                        </button>
                        <Link to="/profile">{user.fullName}</Link>
                        <button type="button" className="text-button" onClick={signOut}>Logout</button>
                    </div>
                </header>
                {notificationsOpen && (
                    <section className="role-notification-popover" aria-label="Notifications">
                        <strong>Notifications</strong>
                        {notifications.map((item) => (
                            <p key={item.id}><strong>{item.title}</strong><br />{item.body}</p>
                        ))}
                        <button type="button" className="text-button" onClick={markRead}>Mark all read</button>
                    </section>
                )}
                <main className="role-dashboard-content">
                    <div className="role-welcome">
                        <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>
                        <span className="account-status status-active">ACTIVE</span>
                    </div>
                    {children}
                </main>
            </div>
        </div>
    );
}
