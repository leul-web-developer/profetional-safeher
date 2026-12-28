import { getInnovationProjects, getPosts, saveInnovationProjects, savePosts } from "./data.service";
import { readStorage, storageKeys, writeStorage } from "./storage.service";

export const communities = [
    { id: "doctor-healthcare", name: "Doctor & Healthcare", description: "Connect with women in medicine, nursing, public health and care innovation.", icon: "✚", coverImage: "/images/homepage/professional-01.png", color: "rose", memberCount: 128 },
    { id: "engineers-innovators", name: "Engineers & Innovators", description: "Share technical projects, engineering ideas and practical problem-solving.", icon: "⌘", coverImage: "/images/homepage/professional-08.png", color: "blue", memberCount: 96 },
    { id: "student-voice", name: "Student Voice", description: "Build confidence, share campus perspectives and amplify student-led ideas.", icon: "◉", coverImage: "/images/homepage/professional-02.png", color: "lilac", memberCount: 214 },
    { id: "university-students", name: "University Students", description: "Find study partners, academic resources and supportive peer conversations.", icon: "▤", coverImage: "/images/homepage/professional-03.png", color: "gold", memberCount: 302 },
    { id: "lecturers-leaders", name: "Lecturers & Leaders", description: "Exchange teaching practice, leadership experience and mentoring resources.", icon: "✦", coverImage: "/images/homepage/professional-04.png", color: "peach", memberCount: 84 },
    { id: "scientists-researchers", name: "Scientists & Researchers", description: "Discover collaborators and discuss research, discovery and evidence.", icon: "⌬", coverImage: "/images/homepage/professional-05.png", color: "teal", memberCount: 73 },
    { id: "women-leadership", name: "Women & Leadership", description: "Grow leadership skills and learn from women shaping their communities.", icon: "⬡", coverImage: "/images/homepage/professional-06.png", color: "purple", memberCount: 167 },
    { id: "women-entrepreneurs", name: "Women Entrepreneurs", description: "Share business lessons, find peers and develop women-led ventures.", icon: "↗", coverImage: "/images/homepage/professional-07.png", color: "orange", memberCount: 119 },
];

export const innovationCategories = [
    "Healthcare Innovation",
    "Engineering & Technology",
    "Education",
    "Agriculture",
    "Science & Research",
    "Business & Entrepreneurship",
    "Leadership & Social Impact",
    "Other Innovations",
];

const adminRoles = new Set(["ADMIN", "SUPER_ADMIN"]);
const safeStatuses = new Set(["Pending", "Approved", "Rejected"]);
const attachmentLimits = {
    image: { size: 2 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/gif", "image/webp"] },
    pdf: { size: 10 * 1024 * 1024, types: ["application/pdf"] },
    video: { size: 20 * 1024 * 1024, types: ["video/mp4", "video/webm", "video/ogg"] },
};

function text(value, maxLength = 3000) {
    return typeof value === "string"
        ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength)
        : "";
}

function readObject(key) {
    const value = readStorage(key, {});
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function readArray(key) {
    const value = readStorage(key, []);
    return Array.isArray(value) ? value : [];
}

function validAttachment(attachment) {
    if (attachment == null) return true;
    if (typeof attachment !== "object" || Array.isArray(attachment)) return false;
    const limit = attachmentLimits[attachment.kind];
    return Boolean(
        limit
        && typeof attachment.name === "string"
        && attachment.name.trim()
        && limit.types.includes(attachment.type)
        && Number.isFinite(attachment.size)
        && attachment.size >= 0
        && attachment.size <= limit.size
    );
}

export function validateCommunityAttachment(file, purpose = "post") {
    if (!file) return { valid: true, attachment: null };
    const allowed = purpose === "project" ? ["image", "pdf", "video"] : ["image", "pdf", "video"];
    const kind = Object.keys(attachmentLimits).find((candidate) => attachmentLimits[candidate].types.includes(file.type));
    if (!kind || !allowed.includes(kind)) {
        return { valid: false, error: "Choose an image (JPG, PNG, GIF, WebP), PDF or MP4/WebM/Ogg video." };
    }
    if (!Number.isFinite(file.size) || file.size < 0 || file.size > attachmentLimits[kind].size) {
        const maxMb = attachmentLimits[kind].size / 1024 / 1024;
        return { valid: false, error: `This ${kind} is too large. Maximum size is ${maxMb} MB.` };
    }
    return {
        valid: true,
        attachment: {
            name: text(file.name, 180),
            type: file.type,
            kind,
            size: file.size,
        },
    };
}

export function getCommunityMemberships(userId) {
    if (!userId) return [];
    const memberships = readObject(storageKeys.communityMemberships);
    return Array.isArray(memberships[userId])
        ? [...new Set(memberships[userId].filter((id) => communities.some((community) => community.id === id)))]
        : [];
}

export function joinCommunity(communityId, userId) {
    if (!userId || !communities.some((community) => community.id === communityId)) return false;
    const memberships = readObject(storageKeys.communityMemberships);
    const current = Array.isArray(memberships[userId]) ? memberships[userId] : [];
    if (current.includes(communityId)) return true;
    return writeStorage(storageKeys.communityMemberships, {
        ...memberships,
        [userId]: [...current.filter((id) => communities.some((community) => community.id === id)), communityId],
    });
}

export function leaveCommunity(communityId, userId) {
    if (!userId) return false;
    const memberships = readObject(storageKeys.communityMemberships);
    const current = Array.isArray(memberships[userId]) ? memberships[userId] : [];
    return writeStorage(storageKeys.communityMemberships, {
        ...memberships,
        [userId]: current.filter((id) => id !== communityId),
    });
}

export function getCommunityPosts(communityId) {
    return getPosts().filter((post) => post.communityId === communityId
        || (!post.communityId && communityId === "student-voice"));
}

export function createCommunityPost(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return null;
    const { communityId, user, title, body, attachment } = input;
    if (!user?.id || !communities.some((community) => community.id === communityId)
        || !getCommunityMemberships(user.id).includes(communityId) || !validAttachment(attachment)) return null;
    const safeTitle = text(title, 160);
    const safeBody = text(body, 3000);
    if (!safeTitle || !safeBody) return null;
    const nextPost = {
        id: crypto.randomUUID(),
        communityId,
        author: text(user.fullName, 120),
        authorId: user.id,
        role: user.role,
        title: safeTitle,
        body: safeBody,
        attachment: attachment ?? null,
        createdAt: new Date().toISOString(),
        likes: 0,
        likedBy: [],
        reactions: {},
        comments: [],
    };
    return savePosts([nextPost, ...getPosts()]) ? nextPost : null;
}

export function updateCommunityPost(postId, userId, updates) {
    if (!postId || !userId || !updates || typeof updates !== "object" || Array.isArray(updates)) return false;
    let updated = false;
    const posts = getPosts().map((post) => {
        if (post.id !== postId || post.authorId !== userId) return post;
        const title = text(updates.title, 160);
        const body = text(updates.body, 3000);
        const attachment = updates.attachment === undefined ? post.attachment : updates.attachment;
        if (!title || !body || !validAttachment(attachment)) return post;
        updated = true;
        return { ...post, title, body, attachment, updatedAt: new Date().toISOString() };
    });
    return updated && savePosts(posts);
}

export function deleteCommunityPost(postId, userId, role) {
    if (!postId || !userId) return false;
    const posts = getPosts();
    const post = posts.find((item) => item.id === postId);
    if (!post || (post.authorId !== userId && !adminRoles.has(role))) return false;
    return savePosts(posts.filter((item) => item.id !== postId));
}

export function togglePostReaction(postId, userId, reaction = "like") {
    if (!postId || !userId || !["like", "love", "insightful"].includes(reaction)) return false;
    let changed = false;
    const posts = getPosts().map((post) => {
        if (post.id !== postId) return post;
        const reactions = post.reactions && typeof post.reactions === "object" ? post.reactions : {};
        const users = Array.isArray(reactions[reaction]) ? reactions[reaction] : [];
        const hasReacted = users.includes(userId);
        changed = true;
        return {
            ...post,
            reactions: { ...reactions, [reaction]: hasReacted ? users.filter((id) => id !== userId) : [...users, userId] },
            ...(reaction === "like" ? { likedBy: hasReacted ? users.filter((id) => id !== userId) : [...users, userId], likes: Math.max(0, (post.likes || 0) + (hasReacted ? -1 : 1)) } : {}),
        };
    });
    return changed && savePosts(posts);
}

export function togglePostBookmark(postId, userId) {
    if (!postId || !userId) return false;
    let changed = false;
    const posts = getPosts().map((post) => {
        if (post.id !== postId) return post;
        const bookmarkedBy = Array.isArray(post.bookmarkedBy) ? post.bookmarkedBy : [];
        const hasBookmarked = bookmarkedBy.includes(userId);
        changed = true;
        return {
            ...post,
            bookmarkedBy: hasBookmarked ? bookmarkedBy.filter((id) => id !== userId) : [...bookmarkedBy, userId],
        };
    });
    return changed && savePosts(posts);
}

export function addPostComment(postId, user, body) {
    const safeBody = text(body, 1200);
    if (!postId || !user?.id || !safeBody) return null;
    let comment;
    const posts = getPosts().map((post) => {
        if (post.id !== postId) return post;
        comment = { id: crypto.randomUUID(), author: text(user.fullName, 120), authorId: user.id, body: safeBody, createdAt: new Date().toISOString() };
        return { ...post, comments: [...(Array.isArray(post.comments) ? post.comments : []), comment] };
    });
    return comment && savePosts(posts) ? comment : null;
}

export function deletePostComment(postId, commentId, userId, role) {
    if (!postId || !commentId || !userId) return false;
    let removed = false;
    const posts = getPosts().map((post) => {
        if (post.id !== postId) return post;
        const comments = (Array.isArray(post.comments) ? post.comments : []).filter((comment) => {
            const canDelete = comment.id === commentId && (comment.authorId === userId || adminRoles.has(role));
            if (canDelete) removed = true;
            return !canDelete;
        });
        return { ...post, comments };
    });
    return removed && savePosts(posts);
}

export function reportCommunityContent(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return false;
    const { user, contentId, contentType, reason } = input;
    const safeReason = text(reason, 500);
    if (!user?.id || !contentId || !["post", "user"].includes(contentType) || !safeReason) return false;
    return writeStorage(storageKeys.communityReports, [{
        id: crypto.randomUUID(),
        reporterId: user.id,
        contentId,
        contentType,
        reason: safeReason,
        status: "Open",
        createdAt: new Date().toISOString(),
    }, ...readArray(storageKeys.communityReports)]);
}

export function getCommunityReports() {
    return readArray(storageKeys.communityReports);
}

export function updateCommunityReportStatus(reportId, status, role) {
    if (!adminRoles.has(role) || !reportId || !["Reviewed", "Closed"].includes(status)) return false;
    let found = false;
    const reports = getCommunityReports().map((report) => {
        if (report.id !== reportId) return report;
        found = true;
        return { ...report, status, reviewedAt: new Date().toISOString() };
    });
    return found && writeStorage(storageKeys.communityReports, reports);
}

export function getCommunityChatMessages(communityId) {
    if (!communities.some((community) => community.id === communityId)) return [];
    const messages = readObject(storageKeys.communityChatMessages);
    const stored = messages[communityId];
    if (Array.isArray(stored)) return stored.filter((message) => message && typeof message.body === "string");
    return [{
        id: `welcome-${communityId}`,
        senderId: "demo-community-guide",
        senderName: "SAFEHER Community Guide",
        body: `Welcome to the ${communities.find((community) => community.id === communityId).name} demo chat. Keep conversations kind and do not share private information.`,
        createdAt: "2026-12-20T09:00:00.000Z",
    }, {
        id: `prompt-${communityId}`,
        senderId: "demo-community-peer",
        senderName: "Abeba Bekele",
        body: "What are you hoping to learn or share with this community?",
        createdAt: "2026-12-20T09:05:00.000Z",
    }];
}

export function sendCommunityChatMessage(communityId, user, body, profileImage = "") {
    const safeBody = text(body, 1000);
    if (!user?.id || !communities.some((community) => community.id === communityId)
        || !getCommunityMemberships(user.id).includes(communityId) || !safeBody) return null;
    const messages = readObject(storageKeys.communityChatMessages);
    const current = getCommunityChatMessages(communityId);
    const message = {
        id: crypto.randomUUID(),
        senderId: user.id,
        senderName: text(user.fullName, 120),
        profileImage: typeof profileImage === "string" ? profileImage : "",
        body: safeBody,
        createdAt: new Date().toISOString(),
    };
    return writeStorage(storageKeys.communityChatMessages, { ...messages, [communityId]: [...current, message] }) ? message : null;
}

export function getInnovationBoardProjects() {
    return getInnovationProjects().map((project) => ({
        ...project,
        status: safeStatuses.has(project.status) || ["Draft", "In Progress", "Ready for Showcase", "Completed"].includes(project.status) ? project.status : "Pending",
        founderName: project.founderName || project.owner || "SAFEHER demo founder",
    }));
}

export function createInnovationSubmission(input, user) {
    if (!user?.id || !input || typeof input !== "object" || Array.isArray(input)) return null;
    const fields = ["title", "founderName", "description", "problem", "solution", "beneficiaries", "stage", "location"];
    const values = Object.fromEntries(fields.map((field) => [field, text(input[field], field === "description" ? 3000 : 400)]));
    const validStages = ["Concept", "Prototype", "Pilot", "Operating", "Scaling"];
    const contactEmail = text(input.contactEmail, 254);
    if (fields.some((field) => !values[field]) || !innovationCategories.includes(input.category)
        || !validStages.includes(values.stage)
        || (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))
        || !validAttachment(input.attachment)) return null;
    const project = {
        id: crypto.randomUUID(),
        ...values,
        ownerId: user.id,
        owner: values.founderName,
        category: input.category,
        contactEmail,
        attachment: input.attachment ?? null,
        status: "Pending",
        submittedAt: new Date().toISOString(),
        likes: 0,
        likedBy: [],
        comments: [],
    };
    return saveInnovationProjects([project, ...getInnovationProjects()]) ? project : null;
}

export function updateInnovationSubmission(projectId, user, updates) {
    if (!projectId || !user?.id || !updates || typeof updates !== "object" || Array.isArray(updates)) return false;
    let updated = false;
    const projects = getInnovationProjects().map((project) => {
        const owner = project.ownerId === user.id || (!project.ownerId && project.owner === user.fullName);
        if (project.id !== projectId || !owner || (project.status && project.status !== "Pending" && !["Draft", "In Progress"].includes(project.status))) return project;
        const title = text(updates.title, 400);
        const description = text(updates.description, 3000);
        const founderName = text(updates.founderName, 120);
        const category = updates.category;
        const problem = text(updates.problem, 1000);
        const solution = text(updates.solution, 1000);
        const beneficiaries = text(updates.beneficiaries, 1000);
        const stage = text(updates.stage, 40);
        const location = text(updates.location, 200);
        const contactEmail = text(updates.contactEmail, 254);
        const attachment = updates.attachment === undefined ? project.attachment : updates.attachment;
        if (!title || !description || !founderName || !problem || !solution || !beneficiaries || !location
            || !innovationCategories.includes(category) || !["Concept", "Prototype", "Pilot", "Operating", "Scaling"].includes(stage)
            || (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))
            || !validAttachment(attachment)) return project;
        updated = true;
        return { ...project, title, description, founderName, owner: founderName, category, problem, solution, beneficiaries, stage, location, contactEmail, attachment };
    });
    return updated && saveInnovationProjects(projects);
}

export function reviewInnovationSubmission(projectId, role, status) {
    if (!adminRoles.has(role) || !safeStatuses.has(status) || status === "Pending") return false;
    let found = false;
    const projects = getInnovationProjects().map((project) => {
        if (project.id !== projectId) return project;
        if (project.status !== "Pending") return project;
        found = true;
        return { ...project, status, reviewedAt: new Date().toISOString() };
    });
    return found && saveInnovationProjects(projects);
}

export function deleteInnovationSubmission(projectId, user) {
    if (!projectId || !user?.id) return false;
    const projects = getInnovationProjects();
    const project = projects.find((item) => item.id === projectId);
    const owner = project?.ownerId === user.id || (!project?.ownerId && project?.owner === user.fullName);
    if (!project || (!owner && !adminRoles.has(user.role))) return false;
    return saveInnovationProjects(projects.filter((item) => item.id !== projectId));
}

export function toggleInnovationLike(projectId, userId) {
    if (!projectId || !userId) return false;
    let found = false;
    const projects = getInnovationProjects().map((project) => {
        if (project.id !== projectId) return project;
        found = true;
        const likedBy = Array.isArray(project.likedBy) ? project.likedBy : [];
        const liked = likedBy.includes(userId);
        return { ...project, likedBy: liked ? likedBy.filter((id) => id !== userId) : [...likedBy, userId], likes: Math.max(0, (project.likes || 0) + (liked ? -1 : 1)) };
    });
    return found && saveInnovationProjects(projects);
}

export function addInnovationComment(projectId, user, body) {
    const safeBody = text(body, 1200);
    if (!projectId || !user?.id || !safeBody) return null;
    let comment;
    const projects = getInnovationProjects().map((project) => {
        if (project.id !== projectId) return project;
        comment = { id: crypto.randomUUID(), authorId: user.id, author: text(user.fullName, 120), body: safeBody, createdAt: new Date().toISOString() };
        return { ...project, comments: [...(Array.isArray(project.comments) ? project.comments : []), comment] };
    });
    return comment && saveInnovationProjects(projects) ? comment : null;
}
