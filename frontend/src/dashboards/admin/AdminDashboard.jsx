import { useState } from "react";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getCertificates, getCourses, getSafetyCases, getScholarships, saveCertificates, getUniversityProfile, saveUniversityProfile } from "../../services/data.service";
import "../Dashboards.css";
import { getApplications, getReports, getUniversities } from "../../services/demoData.service";

export function AdminDashboard() {
    const users = ensureDemoUsers();
    const universities = getUniversities();
    const assignedUniversity = universities.find((item) => item.name === "Addis Ababa University") ?? universities[0];
    const universityUsers = users.filter((item) => item.university === assignedUniversity.name);
    const assignedStudents = universityUsers.filter((item) => item.role === "STUDENT");
    const assignedMentors = universityUsers.filter((item) => item.role === "MENTOR");
    const applications = getApplications().filter((item) => item.universityId === assignedUniversity.id);
    const reports = getReports().filter((item) => item.universityId === assignedUniversity.id);
    const [university, setUniversity] = useState(() => getUniversityProfile());
    const [certificates, setCertificates] = useState(() => getCertificates());
    const [certificateName, setCertificateName] = useState("");
    const students = users.filter((item) => item.role === "STUDENT");
    const mentors = users.filter((item) => item.role === "MENTOR");
    const nav = [
        { label: "University overview", path: "/dashboard/admin" },
        { label: "Students & mentors", path: "/dashboard/admin" },
        { label: "Pillars & services", path: "/pillars" },
        { label: "Scholarships", path: "/modules/opportunities" },
        { label: "Institutional reports", path: "/modules/institutions" },
    ];

    function createCertificate(event) {
        event.preventDefault();
        if (!certificateName.trim()) return;
        const next = [{ id: crypto.randomUUID(), name: certificateName.trim(), university: university.name, createdAt: new Date().toISOString() }, ...certificates];
        if (saveCertificates(next)) { setCertificates(next); setCertificateName(""); }
    }

    return (
        <RoleDashboardLayout eyebrow="University Admin" title={`${university.name} administration`} subtitle="Manage demo university records, services and assigned academic activity." accent="admin" navItems={nav}>
            <div className="role-stat-grid"><article className="role-stat"><strong>{assignedStudents.length}</strong><span>University students</span></article><article className="role-stat"><strong>{assignedMentors.length}</strong><span>University mentors</span></article><article className="role-stat"><strong>{getCourses().length}</strong><span>Academic programs</span></article><article className="role-stat"><strong>{getSafetyCases().length}</strong><span>Aggregate safety cases</span></article></div>
            <div className="role-grid">
                <section className="role-card"><h2>University profile</h2><form className="role-form-grid" onSubmit={(event) => { event.preventDefault(); saveUniversityProfile(university); }}><label>University name<input value={university.name} onChange={(event) => setUniversity({ ...university, name: event.target.value })} /></label><label>Status<select value={university.status} onChange={(event) => setUniversity({ ...university, status: event.target.value })}><option>Active</option><option>Review</option></select></label><button className="button button-primary" type="submit">Save university profile</button></form></section>
                <section className="role-card"><h2>Academic departments</h2><div className="role-list">{university.departments.map((item) => <div className="role-list-row" key={item}><span>{item}</span><span className="role-status">Active</span></div>)}</div></section>
                <section className="role-card"><h2>Scholarships and careers</h2><div className="role-list"><div className="role-list-row"><span>Scholarship listings</span><strong>{getScholarships().length}</strong></div><div className="role-list-row"><span>Community posts</span><strong>Demo monitored</strong></div><div className="role-list-row"><span>Safety details</span><strong>Aggregate only</strong></div></div></section>
                <section className="role-card"><h2>University applications</h2><div className="role-list">{applications.map((item) => <div className="role-list-row" key={item.id}><span>{item.type}</span><strong>{item.status}</strong></div>)}</div></section>
                <section className="role-card"><h2>Demonstration reports</h2><div className="role-list">{reports.map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.status}</strong></div>)}</div></section>
                <section className="role-card"><h2>Demo certificates</h2><form className="role-form-grid" onSubmit={createCertificate}><label>Student name<input value={certificateName} onChange={(event) => setCertificateName(event.target.value)} /></label><button className="button button-primary" type="submit">Create preview</button></form><div className="role-list">{certificates.map((item) => <div className="role-list-row" key={item.id}><span>{item.name}</span><button type="button" className="text-button" onClick={() => window.print()}>Preview / print</button></div>)}</div></section>
            </div>
        </RoleDashboardLayout>
    );
}
