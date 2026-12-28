import { useState } from "react";
import { getRoleDashboardPath } from "../../auth/roles";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getAppointments, getCounselingRequests, getCourseProgress, getCourses, getMentorshipProgress, isCourseEnrolled, saveAppointments, saveCounselingRequests, saveMentorshipProgress } from "../../services/data.service";
import "../Dashboards.css";
import { useAuth } from "../../auth/AuthContext";

export function MentorDashboard() {
    const users = ensureDemoUsers();
    const { user } = useAuth();
    const mentorId = user?.id;
    const assigned = users.filter((item) => item.role === "STUDENT" && item.assignedMentorId === mentorId);
    const assignedIds = new Set(assigned.map((item) => item.id));
    const [requests, setRequests] = useState(() => getCounselingRequests().filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
    const [appointments, setAppointments] = useState(() => getAppointments().filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
    const [progress, setProgress] = useState(() => getMentorshipProgress().filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
    const [appointmentTitle, setAppointmentTitle] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentError, setAppointmentError] = useState("");
    const [recordError, setRecordError] = useState("");
    const nav = [
        { label: "Mentorship overview", path: getRoleDashboardPath("MENTOR") },
        { label: "Community discussions", path: "/modules/community" },
        { label: "Learning resources", path: "/modules/academic-tutorials" },
        { label: "Profile", path: "/profile" },
    ];

    function updateRequest(id, status) {
        const next = getCounselingRequests().map((item) => item.id === id && item.mentorId === mentorId && assignedIds.has(item.studentId) ? { ...item, status } : item);
        if (saveCounselingRequests(next)) {
            setRequests(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setRecordError("");
        } else {
            setRecordError("The counseling request could not be updated.");
        }
    }

    function schedule(event) {
        event.preventDefault();
        if (!appointmentTitle.trim() || !appointmentDate) {
            setAppointmentError("Enter an appointment topic and date.");
            return;
        }
        const student = assigned[0];
        if (!student) {
            setAppointmentError("Assign a student to this mentor before scheduling an appointment.");
            return;
        }
        const next = [{ id: crypto.randomUUID(), mentorId, studentId: student.id, title: appointmentTitle.trim(), date: appointmentDate, student: student.fullName, status: "Scheduled" }, ...getAppointments()];
        if (saveAppointments(next)) {
            setAppointments(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setAppointmentTitle("");
            setAppointmentDate("");
            setAppointmentError("");
        } else {
            setAppointmentError("The appointment could not be saved.");
        }
    }

    function observe(studentId) {
        if (!assignedIds.has(studentId)) return;
        const next = [{ id: crypto.randomUUID(), mentorId, studentId, note: "Demo guidance observation recorded.", progress: "On track", createdAt: new Date().toISOString() }, ...getMentorshipProgress()];
        if (saveMentorshipProgress(next)) {
            setProgress(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setRecordError("");
        } else {
            setRecordError("The observation could not be saved.");
        }
    }

    function updateProgress(id, value) {
        const next = getMentorshipProgress().map((item) => item.id === id && item.mentorId === mentorId && assignedIds.has(item.studentId)
            ? { ...item, progress: value }
            : item);
        if (saveMentorshipProgress(next)) {
            setProgress(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setRecordError("");
        } else {
            setRecordError("The mentorship progress could not be updated.");
        }
    }

    function deleteAppointment(id) {
        const next = getAppointments().filter((item) => !(item.id === id && item.mentorId === mentorId && assignedIds.has(item.studentId)));
        if (saveAppointments(next)) {
            setAppointments(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setRecordError("");
        } else {
            setRecordError("The appointment could not be deleted.");
        }
    }

    function deleteProgress(id) {
        const next = getMentorshipProgress().filter((item) => !(item.id === id && item.mentorId === mentorId && assignedIds.has(item.studentId)));
        if (saveMentorshipProgress(next)) {
            setProgress(next.filter((item) => item.mentorId === mentorId && assignedIds.has(item.studentId)));
            setRecordError("");
        } else {
            setRecordError("The mentorship progress record could not be deleted.");
        }
    }

    return (
        <RoleDashboardLayout eyebrow="Mentor" title="Student guidance workspace" subtitle="Support assigned students and keep private mentorship records separate from public feeds." accent="mentor" navItems={nav}>
            {recordError && <p className="form-alert" role="alert">{recordError}</p>}
            <div className="role-stat-grid"><article className="role-stat"><strong>{assigned.length}</strong><span>Assigned students</span></article><article className="role-stat"><strong>{requests.length}</strong><span>Counseling requests</span></article><article className="role-stat"><strong>{appointments.length}</strong><span>Scheduled appointments</span></article><article className="role-stat"><strong>{progress.length}</strong><span>Guidance observations</span></article></div>
            <div className="role-grid">
                <section className="role-card"><h2>Assigned students</h2><div className="role-list">{assigned.map((student) => <div className="role-list-row" key={student.id}><div><strong>{student.fullName}</strong><p>{student.university} · {student.department}</p><small>{getCourses().filter((course) => isCourseEnrolled(course, student.id)).length} enrolled courses</small></div><button type="button" className="text-button" onClick={() => observe(student.id)}>Record observation</button></div>)}{assigned.length === 0 && <p>No students are assigned to this mentor account.</p>}</div></section>
                <section className="role-card"><h2>Private counseling requests</h2>{requests.length === 0 ? <p>No fictional counseling requests yet.</p> : <div className="role-list">{requests.map((item) => <div className="role-list-row" key={item.id}><div><strong>{item.subject}</strong><p>{item.summary}</p></div><select aria-label="Counseling status" value={item.status} onChange={(event) => updateRequest(item.id, event.target.value)}><option>Requested</option><option>Scheduled</option><option>Closed</option></select></div>)}</div>}</section>
                <section className="role-card"><h2>Schedule an appointment</h2><form className="role-form-grid" onSubmit={schedule}><label>Topic<input value={appointmentTitle} onChange={(event) => setAppointmentTitle(event.target.value)} /></label><label>Date<input type="datetime-local" value={appointmentDate} onChange={(event) => setAppointmentDate(event.target.value)} /></label><button className="button button-primary" type="submit">Schedule demo appointment</button></form>{appointmentError && <p className="form-alert" role="alert">{appointmentError}</p>}<div className="role-list">{appointments.map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.date}</strong><button type="button" className="text-button" onClick={() => deleteAppointment(item.id)}>Delete</button></div>)}</div></section>
                <section className="role-card"><h2>Learning progress for assigned students</h2><div className="role-list">{assigned.flatMap((student) => getCourses().filter((course) => isCourseEnrolled(course, student.id)).map((course) => <div className="role-list-row" key={`${student.id}-${course.id}`}><div><strong>{student.fullName}</strong><p>{course.title}</p></div><span className="role-status">{getCourseProgress(course, student.id)}%</span></div>))}{assigned.every((student) => !getCourses().some((course) => isCourseEnrolled(course, student.id))) && <p>No enrolled course progress is available for assigned students.</p>}</div></section>
                <section className="role-card"><h2>Mentorship progress records</h2><div className="role-list">{progress.map((item) => <div className="role-list-row" key={item.id}><div><strong>{assigned.find((student) => student.id === item.studentId)?.fullName}</strong><p>{item.note}</p></div><select aria-label="Mentorship progress status" value={item.progress} onChange={(event) => updateProgress(item.id, event.target.value)}><option>On track</option><option>Needs follow-up</option><option>Completed</option></select><button type="button" className="text-button" onClick={() => deleteProgress(item.id)}>Delete</button></div>)}</div></section>
            </div>
        </RoleDashboardLayout>
    );
}
