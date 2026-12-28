import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { getRoleDashboardPath } from "../../auth/roles";
import { getAchievements, getCommunityProfiles, getInnovationProjects, getMentorshipRequests, getNotifications, getPosts, isPlatformModuleEnabled, saveMentorshipRequests, saveNotifications } from "../../services/data.service";
import { readStorage, storageKeys } from "../../services/storage.service";
import {
    addInnovationComment,
    addPostComment,
    communities,
    createCommunityPost,
    createInnovationSubmission,
    deleteCommunityPost,
    deleteInnovationSubmission,
    deletePostComment,
    getCommunityChatMessages,
    getCommunityMemberships,
    getCommunityPosts,
    getCommunityReports,
    getInnovationBoardProjects,
    innovationCategories,
    joinCommunity,
    leaveCommunity,
    reportCommunityContent,
    reviewInnovationSubmission,
    sendCommunityChatMessage,
    toggleInnovationLike,
    togglePostBookmark,
    togglePostReaction,
    updateCommunityReportStatus,
    updateCommunityPost,
    updateInnovationSubmission,
    validateCommunityAttachment,
} from "../../services/communityInnovation.service";
import "./community-innovation.css";

const adminRoles = ["ADMIN", "SUPER_ADMIN"];

function localPreview(file) {
    return file ? URL.createObjectURL(file) : "";
}

function mediaPreview(attachment, source) {
    if (!source) return null;
    if (attachment?.kind === "image") return <img src={source} alt="Local upload preview" />;
    if (attachment?.kind === "video") return <video src={source} controls preload="metadata" aria-label="Local video preview" />;
    if (attachment?.kind === "pdf") return <iframe src={source} title="Local PDF preview" />;
    return null;
}

function addDemoNotification(title, body) {
    return saveNotifications([{
        id: crypto.randomUUID(),
        title,
        body,
        createdAt: new Date().toISOString(),
        read: false,
    }, ...getNotifications()]);
}

function AttachmentPicker({ purpose, onChange, error, preview, attachment }) {
    return (
        <div className="ci-upload">
            <label>Optional image, PDF or video
                <input type="file" accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,video/mp4,video/webm,video/ogg" onChange={onChange} />
            </label>
            <small>
                {purpose === "project"
                    ? "2 MB image · 10 MB PDF · 20 MB video. Preview only; no server upload."
                    : "2 MB image · 10 MB PDF · 20 MB video. The file is not permanently uploaded."}
            </small>
            {error && <p className="form-alert" role="alert">{error}</p>}
            {attachment && <p className="ci-file-name">Selected: {attachment.name}</p>}
            {preview && <div className="ci-media-preview">{mediaPreview(attachment, preview)}</div>}
        </div>
    );
}

function FeatureHeader({ eyebrow, title, subtitle, children }) {
    const { user } = useAuth();
    return (
        <header className="ci-page-heading">
            <div>
                <p className="eyebrow">{eyebrow} · DEMO</p>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            <div className="ci-header-actions">{user && <Link className="button button-outline" to={getRoleDashboardPath(user.role)}>Dashboard</Link>}{children}</div>
        </header>
    );
}

export function CommunityInnovationCenter({ mode = "community" }) {
    return mode === "innovation" ? <InnovationPortal /> : <CommunityLanding />;
}

function CommunityLanding() {
    const { user } = useAuth();
    const [query, setQuery] = useState("");
    const [memberships, setMemberships] = useState(() => getCommunityMemberships(user?.id));
    const [error, setError] = useState("");
    const [achievements] = useState(() => getAchievements());
    const profiles = getCommunityProfiles();
    const posts = getPosts().slice(0, 3);
    const filtered = communities.filter((community) => `${community.name} ${community.description}`.toLowerCase().includes(query.trim().toLowerCase()));

    function toggleMembership(communityId) {
        if (!user) {
            setError("Sign in to join a community.");
            return;
        }
        const joined = memberships.includes(communityId);
        const saved = joined ? leaveCommunity(communityId, user.id) : joinCommunity(communityId, user.id);
        if (!saved) {
            setError("Your community membership could not be saved.");
            return;
        }
        setMemberships(getCommunityMemberships(user.id));
        setError("");
    }

    return (
        <div className="community-innovation-page">
            <FeatureHeader
                eyebrow="Talented Female Students Community"
                title="Community & Innovation Center"
                subtitle="Find your people, exchange knowledge and bring women-led ideas to life."
            >
                <Link className="button button-primary" to="/modules/innovation">Explore innovation</Link>
            </FeatureHeader>
            <nav className="ci-tabs" aria-label="Community center sections">
                <Link className="is-current" to="/modules/community">Student communities</Link>
                <Link to="/modules/innovation">Innovation showcase</Link>
            </nav>
            <section className="ci-intro-card">
                <div><span className="ci-demo-badge">DEMO COMMUNITY</span><h2>Belong. Learn. Lead.</h2><p>Eight independent spaces for students, educators, researchers and entrepreneurs. Join only the communities that interest you.</p></div>
                <div className="ci-intro-stat"><strong>{communities.length}</strong><span>special communities</span></div>
            </section>
            {error && <p className="form-alert" role="alert">{error}</p>}
            <div className="ci-toolbar">
                <label>Search communities<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by community or interest" /></label>
            </div>
            <div className="ci-community-grid">
                {filtered.map((community) => {
                    const joined = memberships.includes(community.id);
                    return (
                        <article className={`ci-community-card tone-${community.color}`} key={community.id}>
                            <Link className="ci-community-cover" to={`/communities/${community.id}`}>
                                <img src={community.coverImage} alt="" loading="lazy" />
                                <span className="ci-community-icon" aria-hidden="true">{community.icon}</span>
                                <span className="ci-demo-badge">DEMO</span>
                            </Link>
                            <div className="ci-community-body">
                                <h2><Link to={`/communities/${community.id}`}>{community.name}</Link></h2>
                                <p>{community.description}</p>
                                <div className="ci-community-meta"><span>{community.memberCount + Number(joined)} members</span><span>Community chat</span></div>
                                <div className="ci-card-actions">
                                    <button type="button" className={joined ? "button button-outline" : "button button-primary"} onClick={() => toggleMembership(community.id)}>{joined ? "Leave community" : "Join community"}</button>
                                    <Link className="ci-text-link" to={`/communities/${community.id}`}>Open community →</Link>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
            {filtered.length === 0 && <div className="ci-empty"><h2>No communities found</h2><p>Try another search.</p></div>}
            <div className="ci-two-column">
                <section className="ci-panel">
                    <div className="ci-section-heading"><div><p className="eyebrow">STUDENT NETWORK</p><h2>Talented student profiles</h2></div><span className="ci-demo-badge">FICTIONAL DEMO PROFILES</span></div>
                    <div className="ci-profile-list">
                        {profiles.map((profile) => (
                            <article className="ci-profile-card" key={profile.id}>
                                <span className="ci-avatar">{profile.name?.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                                <div><strong>{profile.name}</strong><p>{profile.university || "SAFEHER demo university"} · {profile.department}</p><small>Interests: {(profile.interests || []).join(", ")}</small><small>Skills & achievements: {profile.skills?.join(", ") || profile.achievement || "Academic mentoring and peer learning"}</small></div>
                            </article>
                        ))}
                    </div>
                </section>
                <section className="ci-panel">
                    <div className="ci-section-heading"><div><p className="eyebrow">COMMUNITY FEED</p><h2>Recent discussions</h2></div><Link to={`/communities/student-voice`}>View feed →</Link></div>
                    <div className="ci-recent-posts">
                        {posts.map((post) => <article key={post.id}><strong>{post.title}</strong><p>{post.body}</p><small>{post.author} · DEMO</small></article>)}
                        {posts.length === 0 && <p>Be the first to start a supportive discussion.</p>}
                    </div>
                </section>
            </div>
            {achievements.length > 0 && <section className="ci-panel ci-achievements"><div className="ci-section-heading"><div><p className="eyebrow">STUDENT RECOGNITION</p><h2>Community achievements</h2></div></div>{achievements.map((item) => <article className="ci-achievement" key={item.id}><strong>{item.title}</strong><p>{item.name} · {item.description}</p></article>)}</section>}
            <section className="ci-innovation-cta">
                <div><span className="ci-demo-badge">WOMEN INNOVATION & ENTREPRENEURSHIP</span><h2>Your idea can make a difference.</h2><p>Register a project, describe the problem it solves and share it with the SAFEHER innovation community.</p></div>
                <Link className="button button-light" to="/modules/innovation">Open innovation portal</Link>
            </section>
        </div>
    );
}

function CommunityMemberCard({ member, user, mentorshipRequested, onRequestMentorship, onReported }) {
    const [reporting, setReporting] = useState(false);
    const [reason, setReason] = useState("");
    function submitReport(event) {
        event.preventDefault();
        const saved = reportCommunityContent({ user, contentId: member.id, contentType: "user", reason });
        onReported(saved ? "Member report submitted to the demo moderation queue." : "Enter a reason to submit a report.");
        setReason("");
        setReporting(false);
    }
    return (
        <article className="ci-profile-card">
            <span className="ci-avatar">{member.name?.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
            <div><strong>{member.name}</strong><p>{member.university || "SAFEHER demo university"} · {member.department}</p><small>Interests: {(member.interests || []).join(", ")}</small><small>Skills: {(member.skills || []).join(", ") || "Learning and peer support"}</small><small>Achievement: {member.achievement || "Community participant"}</small></div>
            {member.role === "MENTOR" && user?.role === "STUDENT" && <span className="ci-demo-badge">Mentor</span>}
            {member.role === "MENTOR" && user?.role === "STUDENT" && <button className="ci-report-user" type="button" disabled={mentorshipRequested} onClick={onRequestMentorship}>{mentorshipRequested ? "Mentorship requested" : "Request mentorship"}</button>}
            {user && member.id !== user.id && <button className="ci-report-user" type="button" onClick={() => setReporting((open) => !open)}>Report member</button>}
            {reporting && <form className="ci-report-user-form" onSubmit={submitReport}><label>Reason<input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} required /></label><button type="submit">Submit report</button></form>}
        </article>
    );
}

export function CommunitySpacePage({ chat = false }) {
    const { communityId = "" } = useParams();
    const { user } = useAuth();
    const community = communities.find((item) => item.id === communityId);
    if (user?.role !== "SUPER_ADMIN" && !isPlatformModuleEnabled("community")) {
        return <main className="community-innovation-page"><section className="ci-empty"><h1>Community temporarily unavailable</h1><p>This service is currently disabled by the platform administrator.</p><Link to="/pillars">Back to services</Link></section></main>;
    }
    if (!community) {
        return <main className="community-innovation-page"><section className="ci-empty"><h1>Community not found</h1><Link to="/modules/community">Back to communities</Link></section></main>;
    }
    return chat ? <CommunityChat community={community} /> : <CommunityFeed community={community} />;
}

function CommunityFeed({ community }) {
    const { user } = useAuth();
    const [memberships, setMemberships] = useState(() => getCommunityMemberships(user?.id));
    const [requests, setRequests] = useState(() => getMentorshipRequests());
    const [posts, setPosts] = useState(() => getCommunityPosts(community.id));
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All posts");
    const [memberSearch, setMemberSearch] = useState("");
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [attachment, setAttachment] = useState(null);
    const [preview, setPreview] = useState("");
    const [uploadError, setUploadError] = useState("");
    const [error, setError] = useState("");
    const [editingPost, setEditingPost] = useState(null);
    const [reports, setReports] = useState(() => getCommunityReports().filter((report) => report.status === "Open"));
    const isMember = memberships.includes(community.id);
    const isAdmin = adminRoles.includes(user?.role);
    const visiblePosts = posts.filter((post) => {
        const matchesSearch = `${post.title} ${post.body} ${post.author}`.toLowerCase().includes(search.trim().toLowerCase());
        const matchesFilter = filter === "All posts" || (filter === "Bookmarked" && Boolean(user && Array.isArray(post.bookmarkedBy) && post.bookmarkedBy.includes(user.id)));
        return matchesSearch && matchesFilter;
    });
    const members = useMemo(() => {
        const seedProfiles = getCommunityProfiles();
        const ownProfile = user && isMember ? [{ id: user.id, name: user.fullName, university: user.university, department: user.department, role: user.role, interests: ["Peer learning", "Community"], skills: ["Collaboration"] }] : [];
        const others = seedProfiles.filter((profile) => !ownProfile.some((own) => own.name.toLowerCase() === profile.name?.toLowerCase()));
        return [...ownProfile, ...others].filter((member) => `${member.name} ${member.university} ${member.department} ${(member.interests || []).join(" ")}`.toLowerCase().includes(memberSearch.trim().toLowerCase()));
    }, [user, isMember, memberSearch]);

    useEffect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    function chooseFile(file) {
        setUploadError("");
        setPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous);
            return "";
        });
        if (!file) {
            setAttachment(null);
            return;
        }
        const result = validateCommunityAttachment(file);
        if (!result.valid) {
            setAttachment(null);
            setUploadError(result.error);
            return;
        }
        setAttachment(result.attachment);
        setPreview(localPreview(file));
    }

    function toggleMembership() {
        const saved = isMember ? leaveCommunity(community.id, user?.id) : joinCommunity(community.id, user?.id);
        if (!saved) {
            setError("Join or leave could not be saved. Sign in and try again.");
            return;
        }
        setMemberships(getCommunityMemberships(user?.id));
        setError("");
    }

    function requestMentorship(profile) {
        if (user?.role !== "STUDENT" || requests.some((request) => request.studentId === user.id && request.mentorId === profile.id)) return;
        const next = [{ id: crypto.randomUUID(), studentId: user.id, studentName: user.fullName, mentorId: profile.id, mentorName: profile.name, status: "Requested", createdAt: new Date().toISOString() }, ...requests];
        if (!saveMentorshipRequests(next)) {
            setError("The mentorship request could not be saved.");
            return;
        }
        setRequests(next);
        setError(addDemoNotification("Mentorship request sent", `Requested mentorship from ${profile.name}.`) ? "" : "Mentorship request saved, but its notification could not be saved.");
    }

    function submitPost(event) {
        event.preventDefault();
        if (!user?.id || !isMember) {
            setError("Join this community before publishing a post.");
            return;
        }
        let notificationError = "";
        if (editingPost) {
            if (!updateCommunityPost(editingPost.id, user.id, { title, body, attachment })) {
                setError("You can edit only your own post, and both title and post text are required.");
                return;
            }
        } else {
            const created = createCommunityPost({ communityId: community.id, user, title, body, attachment });
            if (!created) {
                setError("A title and description are required, or browser storage could not save the post.");
                return;
            }
            if (!addDemoNotification("Community post published", created.title)) notificationError = "Post published, but its notification could not be saved.";
        }
        setPosts(getCommunityPosts(community.id));
        setTitle("");
        setBody("");
        setAttachment(null);
        setPreview("");
        setEditingPost(null);
        setError("");
    }

    function reportPost(postId, reason) {
        const saved = reportCommunityContent({ user, contentId: postId, contentType: "post", reason });
        if (saved) setReports(getCommunityReports().filter((report) => report.status === "Open"));
        setError(saved ? "Report submitted to the demo moderation queue." : "Enter a reason to submit a report.");
    }

    function moderatePost(postId) {
        if (!isAdmin || !deleteCommunityPost(postId, user.id, user.role)) {
            setError("This moderation action is not authorized or could not be saved.");
            return;
        }
        setPosts(getCommunityPosts(community.id));
        setError("");
    }

    return (
        <div className="community-innovation-page ci-detail-page">
            <div className="ci-breadcrumb"><Link to="/modules/community">Community Center</Link><span>/</span><span>{community.name}</span></div>
            <section className={`ci-detail-cover tone-${community.color}`}>
                <img src={community.coverImage} alt="" />
                <div><span className="ci-community-icon">{community.icon}</span><span className="ci-demo-badge">DEMO COMMUNITY</span><h1>{community.name}</h1><p>{community.description}</p><strong>{community.memberCount + Number(isMember)} members</strong></div>
            </section>
            {error && <p className="form-alert" role="status">{error}</p>}
            <div className="ci-detail-actions">
                <button type="button" className={isMember ? "button button-outline" : "button button-primary"} onClick={toggleMembership}>{isMember ? "Leave community" : "Join community"}</button>
                <Link className="button button-outline" to={`/communities/${community.id}/chat`}>Open DEMO chat</Link>
            </div>
            <div className="ci-two-column ci-feed-layout">
                <div>
                    <section className="ci-panel">
                        <div className="ci-section-heading"><div><p className="eyebrow">COMMUNITY FEED</p><h2>Share with this community</h2></div><span className="ci-demo-badge">LOCAL DEMO</span></div>
                        <form className="ci-form" onSubmit={submitPost}>
                            <label>Post title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} /></label>
                            <label>Description<textarea value={body} onChange={(event) => setBody(event.target.value)} maxLength={3000} rows={4} /></label>
                            <AttachmentPicker purpose="post" attachment={attachment} preview={preview} error={uploadError} onChange={(event) => chooseFile(event.target.files?.[0])} />
                            <div className="ci-form-actions"><button className="button button-primary" type="submit" disabled={!isMember}>{editingPost ? "Save changes" : "Publish post"}</button>{editingPost && <button type="button" className="button button-outline" onClick={() => { setEditingPost(null); setTitle(""); setBody(""); setAttachment(null); setPreview(""); }}>Cancel edit</button>}</div>
                            {!isMember && <p className="ci-help">Join to publish posts. Sign in to react, bookmark or comment.</p>}
                        </form>
                    </section>
                    <div className="ci-toolbar ci-feed-toolbar"><label>Search posts<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this community feed" /></label><label>Filter posts<select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All posts</option><option>Bookmarked</option></select></label></div>
                    <section className="ci-post-list">
                        {visiblePosts.map((post) => (
                            <CommunityPost
                                key={post.id}
                                post={post}
                                communityId={community.id}
                                user={user}
                                isAdmin={isAdmin}
                                onChanged={() => setPosts(getCommunityPosts(community.id))}
                                onEdit={() => {
                                    setEditingPost(post);
                                    setTitle(post.title);
                                    setBody(post.body);
                                    setAttachment(post.attachment ?? null);
                                    setPreview("");
                                }}
                                onBookmark={() => { if (togglePostBookmark(post.id, user?.id)) setPosts(getCommunityPosts(community.id)); else setError("Sign in to bookmark this post."); }}
                                onReport={reportPost}
                                onModerate={() => moderatePost(post.id)}
                                onError={setError}
                            />
                        ))}
                        {visiblePosts.length === 0 && <div className="ci-empty"><h2>No posts yet</h2><p>Join the community and start a thoughtful conversation.</p></div>}
                    </section>
                    {isAdmin && <ModerationQueue reports={reports} role={user.role} onChanged={() => { setReports(getCommunityReports().filter((report) => report.status === "Open")); setError(""); }} />}
                </div>
                <aside className="ci-panel ci-member-directory">
                    <div className="ci-section-heading"><div><p className="eyebrow">MEMBER DIRECTORY</p><h2>Featured members</h2></div></div>
                    <p className="ci-help">Fictional demo profiles. Private contact details are not shown.</p>
                    <label className="ci-member-search">Search members<input value={memberSearch} onChange={(event) => setMemberSearch(event.target.value)} placeholder="Find a member" /></label>
                    {members.map((member) => <CommunityMemberCard key={`${community.id}-${member.id}`} member={member} user={user} mentorshipRequested={requests.some((request) => request.studentId === user?.id && request.mentorId === member.id)} onRequestMentorship={() => requestMentorship(member)} onReported={(message) => { setError(message); setReports(getCommunityReports().filter((report) => report.status === "Open")); }} />)}
                    {members.length === 0 && <p>No matching members.</p>}
                </aside>
            </div>
        </div>
    );
}

function CommunityPost({ post, user, isAdmin, onChanged, onEdit, onBookmark, onReport, onModerate, onError }) {
    const [comment, setComment] = useState("");
    const [reportReason, setReportReason] = useState("");
    const ownPost = Boolean(user?.id && (post.authorId === user.id || (!post.authorId && post.author === user.fullName)));
    const reactions = post.reactions && typeof post.reactions === "object" ? post.reactions : {};
    const comments = Array.isArray(post.comments) ? post.comments : [];

    function toggleLike() {
        if (!user?.id || !togglePostReaction(post.id, user.id, "like")) onError("Sign in to react or try again.");
        else onChanged();
    }
    function submitComment(event) {
        event.preventDefault();
        if (!addPostComment(post.id, user, comment)) {
            onError("Sign in and enter a comment before posting.");
            return;
        }
        setComment("");
        if (!addDemoNotification("New community comment", `${user.fullName} added a comment to ${post.title}.`)) {
            onError("Comment added, but its notification could not be saved.");
        }
        onChanged();
    }
    return (
        <article className="ci-post-card" id={`post-${post.id}`}>
            <header><div className="ci-avatar">{post.author?.split(" ").map((part) => part[0]).join("").slice(0, 2) || "SH"}</div><div><strong>{post.author || "SAFEHER member"}</strong><small>{new Date(post.createdAt).toLocaleString()} · DEMO</small></div><span className="ci-demo-badge">COMMUNITY</span></header>
            <h3>{post.title}</h3><p className="ci-post-body">{post.body}</p>
            {post.attachment?.name && <p className="ci-file-name">Attachment: {post.attachment.name} · local demo metadata only</p>}
            <div className="ci-post-actions">
                <button type="button" onClick={toggleLike} disabled={!user}>♥ Like · {Math.max(post.likes || 0, (reactions.like || []).length)}</button>
                <button type="button" disabled={!user} onClick={() => { if (togglePostReaction(post.id, user?.id, "love")) onChanged(); else onError("Sign in to react."); }}>💜 Support · {(reactions.love || []).length}</button>
                <button type="button" disabled={!user} onClick={() => { if (togglePostReaction(post.id, user?.id, "insightful")) onChanged(); else onError("Sign in to react."); }}>✦ Insightful · {(reactions.insightful || []).length}</button>
                <button type="button" disabled={!user} onClick={onBookmark}>{(Array.isArray(post.bookmarkedBy) && post.bookmarkedBy.includes(user?.id)) ? "Bookmarked" : "Bookmark"}</button>
                <Link to={`/communities/${post.communityId || "student-voice"}#post-${post.id}`}>Share in SAFEHER</Link>
                {ownPost && <button type="button" onClick={onEdit}>Edit</button>}
                {(ownPost || isAdmin) && <button type="button" onClick={() => {
                    if (!deleteCommunityPost(post.id, user?.id, user?.role)) onError("This post could not be deleted.");
                    else onChanged();
                }}>Delete</button>}
                {isAdmin && !ownPost && <button type="button" onClick={onModerate}>Moderate: remove post</button>}
                {user && <details className="ci-report"><summary>Report</summary><form onSubmit={(event) => { event.preventDefault(); onReport(post.id, reportReason); setReportReason(""); }}><label>Reason<input value={reportReason} onChange={(event) => setReportReason(event.target.value)} maxLength={500} required /></label><button type="submit">Submit report</button></form></details>}
            </div>
            <div className="ci-comments">
                <h4>Comments ({comments.length})</h4>
                {comments.map((item) => (
                    <p key={item.id}><strong>{item.author}:</strong> {item.body}
                        {user?.id && (item.authorId === user.id || isAdmin) && <button type="button" onClick={() => {
                            if (!deletePostComment(post.id, item.id, user.id, user.role)) onError("This comment could not be deleted.");
                            else onChanged();
                        }}>Delete</button>}
                    </p>
                ))}
                {user && <form onSubmit={submitComment}><input aria-label={`Comment on ${post.title}`} value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1200} placeholder="Add a thoughtful comment" /><button type="submit">Comment</button></form>}
            </div>
        </article>
    );
}

function ModerationQueue({ reports, role, onChanged }) {
    return (
        <section className="ci-panel ci-moderation">
            <div className="ci-section-heading"><div><p className="eyebrow">AUTHORIZED ADMIN VIEW</p><h2>Moderation queue</h2></div><span className="ci-demo-badge">DEMO</span></div>
            {reports.length ? reports.map((report) => <article key={report.id}><strong>{report.contentType} report</strong><p>{report.reason}</p><small>{report.status} · {new Date(report.createdAt).toLocaleString()}</small><div className="ci-post-actions"><button type="button" onClick={() => { updateCommunityReportStatus(report.id, "Reviewed", role); onChanged(); }}>Mark reviewed</button><button type="button" onClick={() => { updateCommunityReportStatus(report.id, "Closed", role); onChanged(); }}>Close report</button></div></article>) : <p>No open content reports.</p>}
        </section>
    );
}

function CommunityChat({ community }) {
    const { user } = useAuth();
    const [memberships, setMemberships] = useState(() => getCommunityMemberships(user?.id));
    const [messages, setMessages] = useState(() => getCommunityChatMessages(community.id));
    const [query, setQuery] = useState("");
    const [body, setBody] = useState("");
    const [error, setError] = useState("");
    const profileImages = readStorage(storageKeys.profileImage, {});
    const isMember = memberships.includes(community.id);
    const visibleMessages = messages.filter((message) => `${message.senderName} ${message.body}`.toLowerCase().includes(query.trim().toLowerCase()));

    function join() {
        if (!joinCommunity(community.id, user?.id)) {
            setError("Sign in to join this community chat.");
            return;
        }
        setMemberships(getCommunityMemberships(user.id));
        setError("");
    }

    function send(event) {
        event.preventDefault();
        const message = sendCommunityChatMessage(community.id, user, body, profileImages?.[user?.id]);
        if (!message) {
            setError("Join this community and enter a message to send.");
            return;
        }
        setMessages(getCommunityChatMessages(community.id));
        setBody("");
        setError("");
    }

    return (
        <div className="community-innovation-page ci-chat-page">
            <div className="ci-breadcrumb"><Link to={`/communities/${community.id}`}>{community.name}</Link><span>/</span><span>DEMO chat</span></div>
            <section className="ci-chat-shell">
                <header className="ci-chat-header"><Link className="ci-chat-back" to={`/communities/${community.id}`}>←</Link><span className="ci-community-icon">{community.icon}</span><div><h1>{community.name}</h1><p>Community conversation · DEMO · Not real-time</p></div><span className="ci-demo-badge">DEMO CHAT</span></header>
                <div className="ci-chat-search"><label>Search messages<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a message or member" /></label></div>
                <div className="ci-chat-history" aria-live="polite">
                    {visibleMessages.map((message) => {
                        const own = message.senderId === user?.id;
                        return <article key={message.id} className={`ci-chat-message${own ? " is-own" : ""}`}>
                            <span className="ci-avatar">{message.profileImage ? <img src={message.profileImage} alt="" /> : message.senderName?.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                            <div><header><strong>{own ? "You" : message.senderName}</strong><time>{new Date(message.createdAt).toLocaleString()}</time></header><p>{message.body}</p></div>
                        </article>;
                    })}
                    {visibleMessages.length === 0 && <div className="ci-empty"><h2>No messages found</h2><p>Try another search or start the conversation.</p></div>}
                </div>
                {error && <p className="form-alert" role="alert">{error}</p>}
                {isMember ? <form className="ci-chat-composer" onSubmit={send}><label>Message<input aria-label="Chat message" value={body} onChange={(event) => setBody(event.target.value)} maxLength={1000} placeholder={`Message ${community.name}`} /></label><button className="button button-primary" type="submit">Send</button></form> : <div className="ci-chat-join"><p>Join this community to participate in its demo chat.</p><button type="button" className="button button-primary" onClick={join}>Join community</button></div>}
            </section>
        </div>
    );
}

function InnovationPortal() {
    const { user } = useAuth();
    const [projects, setProjects] = useState(() => getInnovationBoardProjects());
    const [requests, setRequests] = useState(() => getMentorshipRequests());
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All categories");
    const [status, setStatus] = useState("All statuses");
    const [editing, setEditing] = useState(null);
    const [selectedAttachment, setSelectedAttachment] = useState(null);
    const [preview, setPreview] = useState("");
    const [uploadError, setUploadError] = useState("");
    const [error, setError] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState(() => emptyProjectForm(user));
    const canReview = adminRoles.includes(user?.role);
    const projectCategories = [...new Set([...innovationCategories, ...projects.map((project) => project.category).filter(Boolean)])];
    const filtered = projects.filter((project) => {
        const searchMatch = `${project.title} ${project.founderName} ${project.description} ${project.category}`.toLowerCase().includes(search.trim().toLowerCase());
        return searchMatch && (category === "All categories" || project.category === category) && (status === "All statuses" || project.status === status);
    });

    useEffect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    function setProjectAttachment(file) {
        setError("");
        setUploadError("");
        setPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous);
            return "";
        });
        if (!file) {
            setSelectedAttachment(null);
            return;
        }
        const result = validateCommunityAttachment(file, "project");
        if (!result.valid) {
            setSelectedAttachment(null);
            setUploadError(result.error);
            return;
        }
        setSelectedAttachment(result.attachment);
        setPreview(localPreview(file));
    }

    function submit(event) {
        event.preventDefault();
        const result = editing
            ? updateInnovationSubmission(editing.id, user, { ...form, attachment: selectedAttachment })
            : createInnovationSubmission({ ...form, attachment: selectedAttachment }, user);
        if (!result) {
            setError("Complete all required fields. Only the founder can edit a pending submission.");
            return;
        }
        setProjects(getInnovationBoardProjects());
        setForm(emptyProjectForm(user));
        setSelectedAttachment(null);
        setPreview("");
        setEditing(null);
        setFormOpen(false);
        setError("");
    }

    function beginEdit(project) {
        setEditing(project);
        setForm({
            title: project.title ?? "",
            founderName: project.founderName ?? project.owner ?? user?.fullName ?? "",
            category: innovationCategories.includes(project.category) ? project.category : innovationCategories[0],
            description: project.description ?? "",
            problem: project.problem ?? "Details to be completed by founder.",
            solution: project.solution ?? "Details to be completed by founder.",
            beneficiaries: project.beneficiaries ?? "Community members",
            stage: project.stage ?? "Concept",
            location: project.location ?? user?.university ?? "",
            contactEmail: project.contactEmail ?? "",
        });
        setSelectedAttachment(project.attachment ?? null);
        setPreview("");
        setFormOpen(true);
    }

    function review(projectId, nextStatus) {
        if (!reviewInnovationSubmission(projectId, user?.role, nextStatus)) {
            setError("Only an Admin or Super Admin can review project submissions.");
            return;
        }
        setProjects(getInnovationBoardProjects());
        setError("");
    }

    function requestProjectMentorship(project) {
        if (user?.role !== "STUDENT" || requests.some((request) => request.studentId === user.id && request.projectId === project.id)) return;
        const next = [{ id: crypto.randomUUID(), studentId: user.id, studentName: user.fullName, projectId: project.id, projectTitle: project.title, mentorName: "SAFEHER Innovation Mentor", status: "Requested", createdAt: new Date().toISOString() }, ...requests];
        if (!saveMentorshipRequests(next)) {
            setError("The project mentorship request could not be saved.");
            return;
        }
        setRequests(next);
        setError(addDemoNotification("Project mentorship requested", project.title) ? "" : "Mentorship request saved, but its notification could not be saved.");
    }

    function deleteProject(projectId) {
        if (!deleteInnovationSubmission(projectId, user)) {
            setError("You may delete only your own project, or use an authorized admin account.");
            return;
        }
        setProjects(getInnovationBoardProjects());
    }

    return (
        <div className="community-innovation-page ci-innovation-page">
            <FeatureHeader eyebrow="Women Innovation & Entrepreneurship" title="Innovation Showcase" subtitle="Discover women-led ideas and register a project for the demonstration review board.">
                <Link className="button button-outline" to="/modules/community">Communities</Link>
            </FeatureHeader>
            <nav className="ci-tabs" aria-label="Community center sections"><Link to="/modules/community">Student communities</Link><Link className="is-current" to="/modules/innovation">Innovation showcase</Link></nav>
            <section className="ci-innovation-hero">
                <div><span className="ci-demo-badge">INNOVATION REGISTRATION BOARD · DEMO</span><h2>Ideas grow when they are shared.</h2><p>Submit an innovation, track its fictional review status and connect with other founders.</p></div>
                <button className="button button-primary" type="button" onClick={() => { setEditing(null); setForm(emptyProjectForm(user)); setSelectedAttachment(null); setPreview(""); setUploadError(""); setFormOpen((open) => !open); }}>Register your innovation</button>
            </section>
            {error && <p className="form-alert" role="alert">{error}</p>}
            {formOpen && <section className="ci-panel ci-project-form-panel">
                <div className="ci-section-heading"><div><p className="eyebrow">PROJECT REGISTRATION</p><h2>{editing ? "Edit pending submission" : "Register your project"}</h2></div><span className="ci-demo-badge">PENDING ADMIN REVIEW</span></div>
                <p className="ci-help">Your contact details are used only for this local demo and are not shown publicly.</p>
                <form className="ci-form" onSubmit={submit}>
                    <div className="ci-form-grid">
                        <label>Project title *<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={160} required /></label>
                        <label>Founder name *<input value={form.founderName} onChange={(event) => setForm({ ...form, founderName: event.target.value })} maxLength={120} required /></label>
                        <label>Project category *<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{innovationCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                        <label>Innovation stage *<select value={form.stage} onChange={(event) => setForm({ ...form, stage: event.target.value })}><option>Concept</option><option>Prototype</option><option>Pilot</option><option>Operating</option><option>Scaling</option></select></label>
                        <label>Location *<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} maxLength={200} required /></label>
                        <label>Contact email (private)<input type="email" value={form.contactEmail} onChange={(event) => setForm({ ...form, contactEmail: event.target.value })} maxLength={254} /></label>
                        <label className="ci-full-row">Project description *<textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={3000} required /></label>
                        <label>Problem being solved *<textarea rows={3} value={form.problem} onChange={(event) => setForm({ ...form, problem: event.target.value })} maxLength={1000} required /></label>
                        <label>Proposed solution *<textarea rows={3} value={form.solution} onChange={(event) => setForm({ ...form, solution: event.target.value })} maxLength={1000} required /></label>
                        <label className="ci-full-row">Target beneficiaries *<textarea rows={2} value={form.beneficiaries} onChange={(event) => setForm({ ...form, beneficiaries: event.target.value })} maxLength={1000} required /></label>
                    </div>
                    <AttachmentPicker purpose="project" attachment={selectedAttachment} preview={preview} error={uploadError} onChange={(event) => setProjectAttachment(event.target.files?.[0])} />
                    <div className="ci-form-actions"><button className="button button-primary" type="submit">{editing ? "Save changes" : "Submit for review"}</button><button className="button button-outline" type="button" onClick={() => { setFormOpen(false); setEditing(null); setSelectedAttachment(null); setPreview(""); setUploadError(""); }}>Cancel</button></div>
                </form>
            </section>}
            <section className="ci-board-panel">
                <div className="ci-section-heading"><div><p className="eyebrow">INNOVATION REGISTRATION BOARD</p><h2>Project submissions</h2></div>{canReview && <span className="ci-admin-badge">ADMIN REVIEW ENABLED</span>}</div>
                <div className="ci-toolbar ci-project-filters">
                    <label>Search projects<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, founder or description" /></label>
                    <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{projectCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                    <label>Review status<select value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Draft</option><option>In Progress</option><option>Ready for Showcase</option><option>Completed</option></select></label>
                </div>
                <div className="ci-project-grid">
                    {filtered.map((project) => <InnovationCard
                        key={project.id}
                        project={project}
                        user={user}
                        canReview={canReview}
                        mentorshipRequested={requests.some((request) => request.studentId === user?.id && request.projectId === project.id)}
                        onRequestMentorship={() => requestProjectMentorship(project)}
                        onEdit={() => beginEdit(project)}
                        onDelete={() => deleteProject(project.id)}
                        onReview={review}
                        onUpdate={() => setProjects(getInnovationBoardProjects())}
                        onError={setError}
                    />)}
                </div>
                {filtered.length === 0 && <div className="ci-empty"><h2>No matching innovations</h2><p>Change the filters or register the first project.</p></div>}
            </section>
        </div>
    );
}

function emptyProjectForm(user) {
    return {
        title: "",
        founderName: user?.fullName ?? "",
        category: innovationCategories[0],
        description: "",
        problem: "",
        solution: "",
        beneficiaries: "",
        stage: "Concept",
        location: user?.university ?? "",
        contactEmail: "",
    };
}

function InnovationCard({ project, user, canReview, mentorshipRequested, onRequestMentorship, onEdit, onDelete, onReview, onUpdate, onError }) {
    const [comment, setComment] = useState("");
    const own = Boolean(user && (project.ownerId === user.id || (!project.ownerId && project.owner === user.fullName)));
    const likedBy = Array.isArray(project.likedBy) ? project.likedBy : [];
    const comments = Array.isArray(project.comments) ? project.comments : [];
    const canEdit = own && ["Pending", "Draft", "In Progress"].includes(project.status);
    const statusClass = `status-${String(project.status).toLowerCase().replace(/\s+/g, "-")}`;
    return (
        <article className="ci-project-card">
            <header><span className="ci-project-icon">{project.category?.slice(0, 1) || "I"}</span><span className={`ci-status ${statusClass}`}>{project.status} · DEMO</span></header>
            {project.attachment?.kind === "image" && <div className="ci-project-cover"><span aria-label="Project image selected">Image attachment: {project.attachment.name}</span></div>}
            <p className="eyebrow">{project.category || "Innovation"}</p><h3>{project.title}</h3><p>{project.description}</p>
            <div className="ci-founder"><span className="ci-avatar">{project.founderName?.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><div><strong>{project.founderName}</strong><small>Founder · {project.location || "Location not provided"}</small><small>{project.stage || "Stage not specified"}</small></div></div>
            <details className="ci-project-details"><summary>View project details</summary><dl><div><dt>Problem</dt><dd>{project.problem || "To be completed by founder."}</dd></div><div><dt>Proposed solution</dt><dd>{project.solution || "To be completed by founder."}</dd></div><div><dt>Target beneficiaries</dt><dd>{project.beneficiaries || "Community members"}</dd></div><div><dt>Submitted</dt><dd>{project.submittedAt ? new Date(project.submittedAt).toLocaleDateString() : "Legacy demo project"}</dd></div><div><dt>Contact</dt><dd>{own || canReview ? (project.contactEmail || "Not provided") : "Private to founder and authorized admins"}</dd></div>{Array.isArray(project.resources) && project.resources.length > 0 && <div><dt>Resources</dt><dd>{project.resources.join(", ")}</dd></div>}</dl></details>
            {(project.attachment?.name || project.documentName) && <p className="ci-file-name">Supporting file: {project.attachment?.name || project.documentName} · demo metadata only</p>}
            <div className="ci-post-actions"><button type="button" disabled={!user} onClick={() => { if (!toggleInnovationLike(project.id, user?.id)) onError("Sign in to like this project."); else onUpdate(); }}>♥ Like · {Math.max(project.likes || 0, likedBy.length)}</button>{user?.role === "STUDENT" && <button type="button" disabled={mentorshipRequested} onClick={onRequestMentorship}>{mentorshipRequested ? "Mentorship requested" : "Request project mentorship"}</button>}{canEdit && <button type="button" onClick={onEdit}>{project.status === "Pending" ? "Edit pending" : "Edit project"}</button>}{own && <button type="button" onClick={onDelete}>Delete</button>}{canReview && project.status === "Pending" && <><button type="button" onClick={() => onReview(project.id, "Approved")}>Approve</button><button type="button" onClick={() => onReview(project.id, "Rejected")}>Reject</button></>}</div>
            <div className="ci-comments"><h4>Discussion ({comments.length})</h4>{comments.map((item) => <p key={item.id}><strong>{item.author}:</strong> {item.body}</p>)}{user && <form onSubmit={(event) => { event.preventDefault(); if (!addInnovationComment(project.id, user, comment)) onError("Enter a comment and try again."); else { setComment(""); onUpdate(); } }}><input aria-label={`Comment on ${project.title}`} value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1200} placeholder="Comment on this innovation" /><button type="submit">Comment</button></form>}</div>
        </article>
    );
}
