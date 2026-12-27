import { useState } from "react";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getAppointments, getCounselingRequests, getMentorshipProgress, getCourses, saveAppointments, saveCounselingRequests, saveMentorshipProgress } from "../../services/data.service";
import "../Dashboards.css";
import { useAuth } from "../../auth/AuthContext";

export function MentorDashboard() {
    const users = ensureDemoUsers();
    const { user } = useAuth();
    const mentorId = user?.id;
    const assigned = users.filter((item) => item.role === "STUDENT" && item.assignedMentorId === mentorId);
    const [requests, setRequests] = useState(() => getCounselingRequests());
    const [appointments, setAppointments] = useState(() => getAppointments());
    const [progress, setProgress] = useState(() => getMentorshipProgress());
    const [appointmentTitle, setAppointmentTitle] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");
    const nav = [
        { label: "Mentorship overview", path: "/dashboard/mentor" },
        { label: "Community discussions", path: "/modules/community" },
        { label: "Learning resources", path: "/modules/academic-tutorials" },
        { label: "Profile", path: "/profile" },
    ];

    function updateRequest(id, status) {
        const next = requests.map((item) => item.id === id ? { ...item, status } : item);
        if (saveCounselingRequests(next)) setRequests(next);
    }

    function schedule(event) {
        event.preventDefault();
        if (!appointmentTitle.trim() || !appointmentDate) return;
        const next = [{ id: crypto.randomUUID(), title: appointmentTitle.trim(), date: appointmentDate, student: "Assigned student", status: "Scheduled" }, ...appointments];
        if (saveAppointments(next)) { setAppointments(next); setAppointmentTitle(""); setAppointmentDate(""); }
    }

    function observe(studentId) {
        const next = [{ id: crypto.randomUUID(), studentId, note: "Demo guidance observation recorded.", progress: "On track", createdAt: new Date().toISOString() }, ...progress];
        if (saveMentorshipProgress(next)) setProgress(next);
    }

    return (
        <RoleDashboardLayout eyebrow="Mentor" title="Student guidance workspace" subtitle="Support assigned students and keep private mentorship records separate from public feeds." accent="mentor" navItems={nav}>
            <div className="role-stat-grid"><article className="role-stat"><strong>{assigned.length}</strong><span>Assigned students</span></article><article className="role-stat"><strong>{requests.length}</strong><span>Counseling requests</span></article><article className="role-stat"><strong>{appointments.length}</strong><span>Scheduled appointments</span></article><article className="role-stat"><strong>{progress.length}</strong><span>Guidance observations</span></article></div>
            <div className="role-grid">
                <section className="role-card"><h2>Assigned students</h2><div className="role-list">{assigned.map((student) => <div className="role-list-row" key={student.id}><div><strong>{student.fullName}</strong><p>{student.university}</p></div><button type="button" className="text-button" onClick={() => observe(student.id)}>Record observation</button></div>)}</div></section>
                <section className="role-card"><h2>Private counseling requests</h2>{requests.length === 0 ? <p>No fictional counseling requests yet.</p> : <div className="role-list">{requests.map((item) => <div className="role-list-row" key={item.id}><div><strong>{item.subject}</strong><p>{item.summary}</p></div><select aria-label="Counseling status" value={item.status} onChange={(event) => updateRequest(item.id, event.target.value)}><option>Requested</option><option>Scheduled</option><option>Closed</option></select></div>)}</div>}</section>
                <section className="role-card"><h2>Schedule an appointment</h2><form className="role-form-grid" onSubmit={schedule}><label>Topic<input value={appointmentTitle} onChange={(event) => setAppointmentTitle(event.target.value)} /></label><label>Date<input type="datetime-local" value={appointmentDate} onChange={(event) => setAppointmentDate(event.target.value)} /></label><button className="button button-primary" type="submit">Schedule demo appointment</button></form><div className="role-list">{appointments.map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.date}</strong></div>)}</div></section>
                <section className="role-card"><h2>Learning guidance</h2><div className="role-list">{getCourses().slice(0, 4).map((course) => <div className="role-list-row" key={course.id}><span>{course.title}</span><span className="role-status">Recommend</span></div>)}</div></section>
            </div>
        </RoleDashboardLayout>
    );
}
