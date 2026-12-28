import { useState } from "react";
import { getRoleDashboardPath } from "../../auth/roles";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getCertificates, getCourses, getPlatformActivity, getPlatformSettings, getSafetyCases, getScholarships, saveCertificates, savePlatformActivity, savePlatformSettings } from "../../services/data.service";
import { storageKeys, writeStorage } from "../../services/storage.service";
import { getApplications, getDepartments, getReports, getUniversities, resetDemoData, saveUniversities } from "../../services/demoData.service";
import "../Dashboards.css";

const platformModules = [
    ["academic-tutorials", "Academic Excellence & Tutorials"],
    ["women-academy", "Women Empowerment Academy"],
    ["opportunities", "Scholarships & Opportunities"],
    ["careers", "Employment & Career Gateway"],
    ["community", "Community"],
    ["innovation", "Innovation & Entrepreneurship"],
    ["safety", "Protection & Support"],
    ["institutions", "Institutional dashboards"],
];

export function SuperAdminDashboard() {
    const [users, setUsers] = useState(() => ensureDemoUsers());
    const [universities, setUniversities] = useState(() => getUniversities());
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [activity, setActivity] = useState(() => getPlatformActivity());
    const [settings, setSettings] = useState(() => getPlatformSettings());
    const [universityName, setUniversityName] = useState("");
    const [editingUniversityId, setEditingUniversityId] = useState("");
    const [notice, setNotice] = useState("");
    const courses = getCourses();
    const scholarships = getScholarships();
    const safetyCases = getSafetyCases();
    const applications = getApplications();
    const reports = getReports();
    const departments = getDepartments();
    const visible = roleFilter === "ALL" ? users : users.filter((item) => item.role === roleFilter);
    const nav = [
        { label: "Platform overview", path: getRoleDashboardPath("SUPER_ADMIN") },
        { label: "Pillars & services", path: "/pillars" },
        { label: "Safety aggregates", path: "/modules/institutions" },
        { label: "Profile", path: "/profile" },
    ];

    function recordActivity(action) {
        const nextActivity = [{ id: crypto.randomUUID(), action, actor: "Super Admin demo", createdAt: new Date().toISOString() }, ...activity];
        if (savePlatformActivity(nextActivity)) setActivity(nextActivity);
        else setNotice("The change was saved, but platform activity could not be recorded.");
    }

    function setStatus(id, status) {
        const next = users.map((item) => item.id === id ? { ...item, status } : item);
        if (!writeStorage(storageKeys.users, next)) {
            setNotice("The account status could not be saved.");
            return;
        }
        setUsers(next);
        setNotice("");
        recordActivity(`Account ${status === "ACTIVE" ? "activated" : "deactivated"}`);
    }

    function assignAdmin(id, universityId) {
        const university = universities.find((item) => item.id === universityId);
        if (!university) {
            setNotice("Choose an existing university for this administrator.");
            return;
        }
        const next = users.map((item) => item.id === id && item.role === "ADMIN"
            ? { ...item, university: university.name }
            : item);
        if (!writeStorage(storageKeys.users, next)) {
            setNotice("The administrator assignment could not be saved.");
            return;
        }
        setUsers(next);
        setNotice("");
        recordActivity(`Administrator assigned to ${university.name}`);
    }

    function submitUniversity(event) {
        event.preventDefault();
        const name = universityName.trim();
        if (!name) {
            setNotice("Enter a university name.");
            return;
        }
        if (universities.some((item) => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingUniversityId)) {
            setNotice("A university with that name already exists.");
            return;
        }
        const next = editingUniversityId
            ? universities.map((item) => item.id === editingUniversityId ? { ...item, name } : item)
            : [...universities, { id: crypto.randomUUID(), name, status: "Active", students: 0, mentors: 0 }];
        if (!saveUniversities(next)) {
            setNotice("The university record could not be saved.");
            return;
        }
        if (editingUniversityId) {
            const edited = universities.find((item) => item.id === editingUniversityId);
            if (edited && edited.name !== name) {
                const nextUsers = users.map((item) => item.university === edited.name
                    ? { ...item, university: name }
                    : item);
                const nextCertificates = getCertificates().map((item) => item.universityId === editingUniversityId || item.university === edited.name
                    ? { ...item, university: name }
                    : item);
                if (!writeStorage(storageKeys.users, nextUsers) || !saveCertificates(nextCertificates)) {
                    setNotice("The university was renamed, but some linked records could not be updated.");
                    setUniversities(next);
                    return;
                }
                setUsers(nextUsers);
            }
        }
        setUniversities(next);
        setUniversityName("");
        setEditingUniversityId("");
        setNotice("");
        recordActivity(`${editingUniversityId ? "University updated" : "University created"}: ${name}`);
    }

    function deleteUniversity(universityId) {
        const university = universities.find((item) => item.id === universityId);
        if (!university) return;
        const inUse = users.some((item) => item.university === university.name)
            || departments.some((item) => item.universityId === universityId)
            || reports.some((item) => item.universityId === universityId)
            || applications.some((item) => item.universityId === universityId)
            || getCertificates().some((item) => item.universityId === universityId || item.university === university.name);
        if (inUse) {
            setNotice("This university has linked accounts or records. Reassign or remove those links before deleting it.");
            return;
        }
        const next = universities.filter((item) => item.id !== universityId);
        if (!saveUniversities(next)) {
            setNotice("The university could not be deleted.");
            return;
        }
        setUniversities(next);
        setNotice("");
        recordActivity(`University deleted: ${university.name}`);
    }

    function toggleModule(moduleId) {
        const disabledModuleIds = settings.disabledModuleIds.includes(moduleId)
            ? settings.disabledModuleIds.filter((item) => item !== moduleId)
            : [...settings.disabledModuleIds, moduleId];
        const next = { disabledModuleIds };
        if (!savePlatformSettings(next)) {
            setNotice("The platform module setting could not be saved.");
            return;
        }
        setSettings(next);
        setNotice("");
        recordActivity(`Platform module ${disabledModuleIds.includes(moduleId) ? "enabled" : "disabled"}: ${moduleId}`);
    }

    function resetDemoRecords() {
        resetDemoData();
        window.location.reload();
    }

    return (
        <RoleDashboardLayout eyebrow="Super Admin" title="National platform command" subtitle="Monitor SAFEHER platform-wide activity and demo institutional governance." accent="super" navItems={nav}>
            {notice && <p className="form-alert" role="alert">{notice}</p>}
            <div className="role-stat-grid">
                <article className="role-stat"><strong>{users.length}</strong><span>Total platform users</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "ADMIN").length}</strong><span>Administrators</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "MENTOR").length}</strong><span>Mentors</span></article>
                <article className="role-stat"><strong>{users.filter((item) => item.role === "STUDENT").length}</strong><span>Students</span></article>
            </div>
            <div className="role-grid">
                <section className="role-card">
                    <div className="section-heading"><h2>Platform user governance</h2><select aria-label="Filter platform users" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="ALL">All roles</option><option value="ADMIN">Admin</option><option value="MENTOR">Mentor</option><option value="STUDENT">Student</option></select></div>
                    <div className="role-table-wrap"><table className="role-table"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>University / control</th></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td>{item.fullName}</td><td>{item.role}</td><td>{item.status}</td><td>{item.role === "ADMIN" ? <select aria-label={`Assign ${item.fullName} to university`} value={universities.find((university) => university.name === item.university)?.id ?? ""} onChange={(event) => assignAdmin(item.id, event.target.value)}><option value="" disabled>Select university</option>{universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}</select> : <>{item.university} {item.role !== "SUPER_ADMIN" && <button type="button" className="text-button" onClick={() => setStatus(item.id, item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>{item.status === "ACTIVE" ? "Deactivate" : "Activate"}</button>}</>}</td></tr>)}</tbody></table></div>
                </section>
                <section className="role-card"><h2>Platform monitoring</h2><div className="role-list"><div className="role-list-row"><span>Universities</span><strong>{universities.length}</strong></div><div className="role-list-row"><span>Four pillars</span><strong>4</strong></div><div className="role-list-row"><span>Eight services</span><strong>8</strong></div><div className="role-list-row"><span>Active courses</span><strong>{courses.length}</strong></div><div className="role-list-row"><span>Scholarship listings</span><strong>{scholarships.length}</strong></div><div className="role-list-row"><span>Applications</span><strong>{applications.length}</strong></div><div className="role-list-row"><span>Reports</span><strong>{reports.length}</strong></div><div className="role-list-row"><span>Demonstration safety cases</span><strong>{safetyCases.length}</strong></div></div></section>
                <section className="role-card">
                    <h2>University management</h2>
                    <form className="role-form-grid" onSubmit={submitUniversity}><label>University name<input value={universityName} onChange={(event) => setUniversityName(event.target.value)} /></label><button className="button button-primary" type="submit">{editingUniversityId ? "Save university" : "Add university"}</button>{editingUniversityId && <button type="button" className="text-button" onClick={() => { setEditingUniversityId(""); setUniversityName(""); }}>Cancel edit</button>}</form>
                    <div className="role-list">{universities.map((item) => <div className="role-list-row" key={item.id}><span>{item.name}</span><div className="role-actions"><button type="button" className="text-button" onClick={() => { setEditingUniversityId(item.id); setUniversityName(item.name); }}>Edit</button><button type="button" className="text-button" onClick={() => deleteUniversity(item.id)}>Delete</button></div></div>)}</div>
                </section>
                <section className="role-card"><h2>Reports & system activity</h2><div className="role-list">{reports.map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.status}</strong></div>)}{activity.slice(0, 6).map((item) => <div className="role-list-row" key={item.id}><span>{item.action}</span><small>{item.actor}</small></div>)}</div></section>
                <section className="role-card"><h2>Platform module settings</h2><p>Disabled modules remain available to Super Admin for platform review. Changes are stored in this browser demonstration only.</p><div className="role-list">{platformModules.map(([id, label]) => <label className="role-list-row" key={id}><span>{label}</span><input type="checkbox" checked={!settings.disabledModuleIds.includes(id)} onChange={() => toggleModule(id)} aria-label={`${label} enabled`} /></label>)}</div></section>
                <section className="role-card"><h2>Demo platform data</h2><p>Reset demonstration records in this browser. User-created accounts are preserved.</p><div className="role-actions"><button type="button" className="button button-primary" onClick={resetDemoRecords}>Reset demonstration data</button></div></section>
            </div>
        </RoleDashboardLayout>
    );
}
