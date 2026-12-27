import { RoleDashboardLayout } from "../components/RoleDashboardLayout";
import { getCourses, getScholarships, getOpportunities, getPosts, getNotifications, getAchievements } from "../../services/data.service";
import { getApplications } from "../../services/demoData.service";
import { useAuth } from "../../auth/AuthContext";

export function StudentDashboard() {
    const { user } = useAuth();
    const applications = getApplications().filter((item) => item.studentId === user?.id);
    const courses = getCourses();
    const scholarships = getScholarships();
    const opportunities = getOpportunities();
    const posts = getPosts();
    const notifications = getNotifications();
    const achievements = getAchievements();
    const nav = [
        { label: "Learning dashboard", path: "/dashboard/student" },
        { label: "Academic Excellence", path: "/modules/academic-tutorials" },
        { label: "Women Academy", path: "/modules/women-academy" },
        { label: "Scholarships", path: "/modules/opportunities" },
        { label: "Careers", path: "/modules/careers" },
        { label: "Community", path: "/modules/community" },
        { label: "Innovation", path: "/modules/innovation" },
        { label: "Safety support", path: "/modules/safety" },
    ];

    return (
        <RoleDashboardLayout eyebrow="Student" title="Your SAFEHER learning journey" subtitle="Continue learning, explore opportunities and stay connected." accent="student" navItems={nav}>
            <div className="role-stat-grid"><article className="role-stat"><strong>{courses.filter((item) => item.enrolled).length}</strong><span>Enrolled courses</span></article><article className="role-stat"><strong>{scholarships.filter((item) => item.applied).length}</strong><span>Scholarship applications</span></article><article className="role-stat"><strong>{opportunities.filter((item) => item.applied).length}</strong><span>Career applications</span></article><article className="role-stat"><strong>{notifications.filter((item) => !item.read).length}</strong><span>Unread notifications</span></article></div>
            <div className="role-grid">
                <section className="role-card"><h2>Continue learning</h2><div className="role-list">{courses.slice(0, 4).map((course) => <div className="role-list-row" key={course.id}><div><strong>{course.title}</strong><p>{course.category}</p></div><span className="role-status">{course.progress}%</span></div>)}</div></section>
                <section className="role-card"><h2>Recommended opportunities</h2><div className="role-list">{scholarships.slice(0, 3).map((item) => <div className="role-list-row" key={item.id}><div><strong>{item.title}</strong><p>{item.deadline}</p></div><span className="role-status">{item.applied ? item.applicationStatus : "Open"}</span></div>)}</div></section>
                <section className="role-card"><h2>Community activity</h2><div className="role-list">{posts.slice(0, 3).map((post) => <div className="role-list-row" key={post.id}><span>{post.title}</span><strong>{post.likes} likes</strong></div>)}</div></section>
                <section className="role-card"><h2>Achievements and saved resources</h2><div className="role-list">{achievements.slice(0, 3).map((item) => <div className="role-list-row" key={item.id}><span>{item.title}</span><strong>{item.name}</strong></div>)}</div></section>
                <section className="role-card"><h2>Application history</h2><div className="role-list">{applications.length ? applications.map((item) => <div className="role-list-row" key={item.id}><span>{item.type}</span><strong>{item.status}</strong></div>) : <p>No centralized applications yet.</p>}</div></section>
            </div>
        </RoleDashboardLayout>
    );
}
