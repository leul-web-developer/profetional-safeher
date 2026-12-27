import { useState } from "react";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getCourses, getPlatformActivity, getSafetyCases, getScholarships, savePlatformActivity } from "../../services/data.service";
import { storageKeys, writeStorage } from "../../services/storage.service";
import { getApplications, getUniversities, resetDemoData } from "../../services/demoData.service";
import "../Dashboards.css";

export function SuperAdminDashboard() {
    const [users, setUsers] = useState(() => ensureDemoUsers());
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [activity] = useState(() => getPlatformActivity());
    const courses = getCourses();
    const scholarships = getScholarships();
    const safetyCases = getSafetyCases();
    const universities = getUniversities();
    const applications = getApplications();
    const visible = roleFilter === "ALL" ? users : users.filter((item) => item.role === roleFilter);
    const nav = [
        { label: "Platform overview", path: "/dashboard/super-admin" },
        { label: "Pillars & services", path: "/pillars" },
        { label: "Safety aggregates", path: "/modules/institutions" },
        { label: "Profile", path: "/profile" },
    ];

    function setStatus(id, status) {
        const next = users.map((item) => item.id === id ? { ...item, status } : item);
        if (writeStorage(storageKeys.users, next)) {
            setUsers(next);
            const log = [{ id: crypto.randomUUID(), action: `Account ${status === "ACTIVE" ? "activated" : "deactivated"}`, actor: "Super Admin demo", createdAt: new Date().toISOString() }, ...activity];
            savePlatformActivity(log);
        }
    }

    function resetDemoRecords() {
        resetDemoData();
        window.location.reload();
    }

    return (
        <RoleDashboardLayout eyebrow="Super Admin" title="National platform command" subtitle="Monitor SAFEHER platform-wide activity and demo institutional governance." accent="super" navItems={nav}>
            <div className="role-stat-grid">
                <article className="role-stat"><strong>{users.length}</strong><span>Total platform users</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "ADMIN").length}</strong><span>Administrators</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "MENTOR").length}</strong><span>Mentors</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "STUDENT").length}</strong><span>Students</span></article>
            </div>
            <div className="role-grid">
                <section className="role-card">
                    <div className="section-heading"><h2>Platform user governance</h2><select aria-label="Filter platform users" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="ALL">All roles</option><option value="ADMIN">Admin</option><option value="MENTOR">Mentor</option><option value="STUDENT">Student</option></select></div>
                    <div className="role-table-wrap"><table className="role-table"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Control</th></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td>{item.fullName}</td><td>{item.role}</td><td>{item.status}</td><td>{item.role !== "SUPER_ADMIN" && <button type="button" className="text-button" onClick={() => setStatus(item.id, item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>{item.status === "ACTIVE" ? "Deactivate" : "Activate"}</button>}</td></tr>)}</tbody></table></div>
                </section>
                <section className="role-card"><h2>Platform monitoring</h2><div className="role-list"><div className="role-list-row"><span>Universities</span><strong>{universities.length}</strong></div><div className="role-list-row"><span>Four pillars</span><strong>4</strong></div><div className="role-list-row"><span>Eight services</span><strong>8</strong></div><div className="role-list-row"><span>Active courses</span><strong>{courses.length}</strong></div><div className="role-list-row"><span>Scholarship listings</span><strong>{scholarships.length}</strong></div><div className="role-list-row"><span>Applications</span><strong>{applications.length}</strong></div><div className="role-list-row"><span>Demonstration safety cases</span><strong>{safetyCases.length}</strong></div></div></section>
                <section className="role-card"><h2>Demonstration universities</h2><div className="role-list">{universities.map((item) => <div className="role-list-row" key={item.id}><span>{item.name}</span><strong>{item.students} students</strong></div>)}</div></section>
                <section className="role-card"><h2>Recent system activity</h2><div className="role-list">{activity.slice(0, 6).map((item) => <div className="role-list-row" key={item.id}><span>{item.action}</span><small>{item.actor}</small></div>)}</div></section>
                <section className="role-card"><h2>Demo platform settings</h2><p>Browser demonstration mode. Review LocalStorage access, demo account status, and institutional mock records.</p><div className="role-actions"><button type="button" className="button button-primary" onClick={resetDemoRecords}>Reset demonstration data</button></div></section>
            </div>
        </RoleDashboardLayout>
    );
}
