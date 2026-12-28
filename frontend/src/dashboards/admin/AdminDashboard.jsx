import { useState } from "react";
import { getRoleDashboardPath } from "../../auth/roles";
import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { ensureDemoUsers } from "../../services/auth.service";
import { getCertificates, getCourses, getSafetyCases, getScholarships, saveCertificates } from "../../services/data.service";
import "../Dashboards.css";
import { getApplications, getDepartments, getReports, getUniversities, saveDepartments, saveUniversities } from "../../services/demoData.service";
import { useAuth } from "../../auth/AuthContext";
import { storageKeys, writeStorage } from "../../services/storage.service";

export function AdminDashboard() {
    const { user } = useAuth();
    const [users, setUsers] = useState(() => ensureDemoUsers());
    const universities = getUniversities();
    const assignedUniversity = universities.find((item) => item.name === user?.university);
    const universityUsers = assignedUniversity ? users.filter((item) => item.university === assignedUniversity.name) : [];
    const assignedStudents = universityUsers.filter((item) => item.role === "STUDENT");
    const assignedMentors = universityUsers.filter((item) => item.role === "MENTOR");
    const applications = assignedUniversity ? getApplications().filter((item) => item.universityId === assignedUniversity.id) : [];
    const reports = assignedUniversity ? getReports().filter((item) => item.universityId === assignedUniversity.id) : [];
    const safetyCases = assignedUniversity ? getSafetyCases().filter((item) => item.universityId === assignedUniversity.id) : [];
    const [departments, setDepartments] = useState(() => assignedUniversity
        ? getDepartments().filter((item) => item.universityId === assignedUniversity.id)
        : []);
    const [universityStatus, setUniversityStatus] = useState(() => assignedUniversity?.status ?? "");
    const [newDepartment, setNewDepartment] = useState("");
    const [certificates, setCertificates] = useState(() => assignedUniversity
        ? getCertificates().filter((item) => item.universityId === assignedUniversity.id || item.university === assignedUniversity.name)
        : []);
    const [certificateStudentId, setCertificateStudentId] = useState("");
    const [editingCertificateId, setEditingCertificateId] = useState("");
    const [certificatePreview, setCertificatePreview] = useState(null);
    const [notice, setNotice] = useState("");
    const nav = [
        { label: "University overview", path: getRoleDashboardPath("ADMIN") },
        { label: "Pillars & services", path: "/pillars" },
        { label: "Scholarships", path: "/modules/opportunities" },
        { label: "Institutional reports", path: "/modules/institutions" },
    ];

    function updateUsers(next, successMessage) {
        if (!writeStorage(storageKeys.users, next)) {
            setNotice("The account changes could not be saved.");
            return;
        }
        setUsers(next);
        setNotice(successMessage);
    }

    function setMemberStatus(id, status) {
        updateUsers(users.map((item) => item.id === id && item.university === assignedUniversity.name
            ? { ...item, status }
            : item), "");
    }

    function setStudentMentor(studentId, mentorId) {
        if (!assignedStudents.some((item) => item.id === studentId)
            || (mentorId && !assignedMentors.some((item) => item.id === mentorId))) {
            setNotice("Only students and mentors assigned to this university can be linked.");
            return;
        }
        updateUsers(users.map((item) => item.id === studentId
            ? { ...item, assignedMentorId: mentorId || "" }
            : item), "");
    }

    function setMemberDepartment(memberId, departmentName) {
        if (!universityUsers.some((item) => item.id === memberId)
            || (departmentName && !departments.some((item) => item.name === departmentName))) {
            setNotice("Choose an existing department for a member of this university.");
            return;
        }
        updateUsers(users.map((item) => item.id === memberId
            ? { ...item, department: departmentName }
            : item), "");
    }

    function saveUniversity(event) {
        event.preventDefault();
        if (!assignedUniversity) return;
        const next = universities.map((item) => item.id === assignedUniversity.id
            ? { ...item, status: universityStatus }
            : item);
        if (saveUniversities(next)) setNotice("University status saved.");
        else setNotice("The university status could not be saved.");
    }

    function addDepartment(event) {
        event.preventDefault();
        const name = newDepartment.trim();
        if (!name) {
            setNotice("Enter a department name.");
            return;
        }
        if (departments.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
            setNotice("That department already exists at this university.");
            return;
        }
        const next = [...departments, { id: crypto.randomUUID(), universityId: assignedUniversity.id, name }];
        if (!saveDepartments([...getDepartments().filter((item) => item.universityId !== assignedUniversity.id), ...next])) {
            setNotice("The department could not be saved.");
            return;
        }
        setDepartments(next);
        setNewDepartment("");
        setNotice("");
    }

    function deleteDepartment(department) {
        if (universityUsers.some((item) => item.department === department.name)) {
            setNotice("Reassign members to another department before deleting this one.");
            return;
        }
        const next = departments.filter((item) => item.id !== department.id);
        if (!saveDepartments([...getDepartments().filter((item) => item.universityId !== assignedUniversity.id), ...next])) {
            setNotice("The department could not be deleted.");
            return;
        }
        setDepartments(next);
        setNotice("");
    }

    function saveCertificate(event) {
        event.preventDefault();
        const student = assignedStudents.find((item) => item.id === certificateStudentId);
        if (!student) {
            setNotice("Choose a student assigned to this university.");
            return;
        }
        const certificateDetails = {
            name: student.fullName,
            studentId: student.id,
            universityId: assignedUniversity.id,
            university: assignedUniversity.name,
        };
        const next = editingCertificateId
            ? certificates.map((item) => item.id === editingCertificateId ? { ...item, ...certificateDetails } : item)
            : [{ id: crypto.randomUUID(), ...certificateDetails, createdAt: new Date().toISOString() }, ...certificates];
        const allCertificates = getCertificates().filter((item) => item.universityId !== assignedUniversity.id && item.university !== assignedUniversity.name);
        if (!saveCertificates([...allCertificates, ...next])) {
            setNotice("The certificate could not be saved.");
            return;
        }
        setCertificates(next);
        setCertificatePreview(next.find((item) => item.id === (editingCertificateId || next[0].id)) ?? null);
        setCertificateStudentId("");
        setEditingCertificateId("");
        setNotice("");
    }

    function deleteCertificate(id) {
        const next = certificates.filter((item) => item.id !== id);
        const allCertificates = getCertificates().filter((item) => item.universityId !== assignedUniversity.id && item.university !== assignedUniversity.name);
        if (!saveCertificates([...allCertificates, ...next])) {
            setNotice("The certificate could not be deleted.");
            return;
        }
        setCertificates(next);
        if (certificatePreview?.id === id) setCertificatePreview(null);
        setNotice("");
    }

    function printCertificate(certificate) {
        setCertificatePreview(certificate);
        window.setTimeout(() => window.print(), 50);
    }

    return (
        <RoleDashboardLayout eyebrow="University Admin" title={assignedUniversity ? `${assignedUniversity.name} administration` : "University administration"} subtitle="Manage demo university records, services and assigned academic activity." accent="admin" navItems={nav}>
            {notice && <p className="form-alert" role="status">{notice}</p>}
            {!assignedUniversity ? (
                <section className="role-card"><h2>No university assigned</h2><p>This administrator does not currently have an authorized university. Contact a Super Admin to assign one.</p></section>
            ) : (
                <>
                    <div className="role-stat-grid"><article className="role-stat"><strong>{assignedStudents.length}</strong><span>University students</span></article><article className="role-stat"><strong>{assignedMentors.length}</strong><span>University mentors</span></article><article className="role-stat"><strong>{getCourses().length}</strong><span>Academic programs</span></article><article className="role-stat"><strong>{safetyCases.length}</strong><span>University safety aggregates</span></article></div>
                    <div className="role-grid">
                        <section className="role-card"><h2>University profile</h2><form className="role-form-grid" onSubmit={saveUniversity}><label>University name<input value={assignedUniversity.name} readOnly /></label><label>Status<select value={universityStatus} onChange={(event) => setUniversityStatus(event.target.value)}><option>Active</option><option>Review</option></select></label><button className="button button-primary" type="submit">Save university status</button></form></section>
                        <section className="role-card"><h2>Academic departments</h2><form className="role-form-grid" onSubmit={addDepartment}><label>New department<input value={newDepartment} onChange={(event) => setNewDepartment(event.target.value)} /></label><button className="button button-primary" type="submit">Add department</button></form><div className="role-list">{departments.map((item) => <div className="role-list-row" key={item.id}><span>{item.name}</span><button type="button" className="text-button" onClick={() => deleteDepartment(item)}>Delete</button></div>)}</div></section>
                        <section className="role-card"><h2>Assigned students</h2><div className="role-list">{assignedStudents.length ? assignedStudents.map((student) => <div className="role-list-row" key={student.id}><div><strong>{student.fullName}</strong><p>{student.department || "No department"} · {student.status}</p></div><div className="role-actions"><select aria-label={`Department for ${student.fullName}`} value={departments.some((item) => item.name === student.department) ? student.department : ""} onChange={(event) => setMemberDepartment(student.id, event.target.value)}><option value="">No department</option>{departments.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select><select aria-label={`Mentor for ${student.fullName}`} value={assignedMentors.some((item) => item.id === student.assignedMentorId) ? student.assignedMentorId : ""} onChange={(event) => setStudentMentor(student.id, event.target.value)}><option value="">No mentor</option>{assignedMentors.map((item) => <option key={item.id} value={item.id}>{item.fullName}</option>)}</select><button type="button" className="text-button" onClick={() => setMemberStatus(student.id, student.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>{student.status === "ACTIVE" ? "Deactivate" : "Activate"}</button></div></div>) : <p>No assigned students.</p>}</div></section>
                        <section className="role-card"><h2>Assigned mentors</h2><div className="role-list">{assignedMentors.length ? assignedMentors.map((mentor) => <div className="role-list-row" key={mentor.id}><div><strong>{mentor.fullName}</strong><p>{mentor.department || "No department"} · {mentor.status}</p></div><div className="role-actions"><select aria-label={`Department for ${mentor.fullName}`} value={departments.some((item) => item.name === mentor.department) ? mentor.department : ""} onChange={(event) => setMemberDepartment(mentor.id, event.target.value)}><option value="">No department</option>{departments.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select><button type="button" className="text-button" onClick={() => setMemberStatus(mentor.id, mentor.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>{mentor.status === "ACTIVE" ? "Deactivate" : "Activate"}</button></div></div>) : <p>No assigned mentors.</p>}</div></section>
                        <section className="role-card"><h2>Academic opportunities</h2><div className="role-list"><div className="role-list-row"><span>Scholarship listings</span><strong>{getScholarships().length}</strong></div><div className="role-list-row"><span>Community posts</span><strong>Demo monitored</strong></div><div className="role-list-row"><span>Safety details</span><strong>Aggregate only</strong></div></div></section>
                        <section className="role-card"><h2>University applications</h2><div className="role-list">{applications.map((item) => <div className="role-list-row" key={item.id}><span>{item.type}</span><strong>{item.status}</strong></div>)}</div></section>
                        <section className="role-card"><h2>Demonstration reports</h2><div className="role-list">{reports.map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.status}</strong></div>)}</div></section>
                        <section className="role-card"><h2>Demo certificates</h2><form className="role-form-grid" onSubmit={saveCertificate}><label>Assigned student<select aria-label="Certificate recipient" value={certificateStudentId} onChange={(event) => setCertificateStudentId(event.target.value)}><option value="">Select student</option>{assignedStudents.map((student) => <option key={student.id} value={student.id}>{student.fullName}</option>)}</select></label><button className="button button-primary" type="submit" disabled={assignedStudents.length === 0}>{editingCertificateId ? "Save certificate" : "Create certificate"}</button>{editingCertificateId && <button type="button" className="text-button" onClick={() => { setEditingCertificateId(""); setCertificateStudentId(""); }}>Cancel edit</button>}</form>{assignedStudents.length === 0 && <p>No assigned students are available for certificates.</p>}<div className="role-list">{certificates.map((item) => <div className="role-list-row" key={item.id}><span>{item.name}</span><div className="role-actions"><button type="button" className="text-button" onClick={() => { setEditingCertificateId(item.id); setCertificateStudentId(item.studentId ?? ""); }}>Edit</button><button type="button" className="text-button" onClick={() => printCertificate(item)}>Preview / print</button><button type="button" className="text-button" onClick={() => deleteCertificate(item.id)}>Delete</button></div></div>)}</div></section>
                        {certificatePreview && <section className="role-card print-certificate" aria-label="Certificate preview"><p>SAFEHER DEMONSTRATION CERTIFICATE</p><h2>Certificate of Participation</h2><p>This certificate recognizes <strong>{certificatePreview.name}</strong> for participation in a SAFEHER demonstration program at {certificatePreview.university}.</p><p className="resource-meta">Demonstration record only — not an official award.</p></section>}
                    </div>
                </>
            )}
        </RoleDashboardLayout>
    );
}
