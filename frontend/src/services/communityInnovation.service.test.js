import { beforeEach, describe, expect, it } from "vitest";
import {
    addInnovationComment,
    addPostComment,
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
    joinCommunity,
    leaveCommunity,
    reportCommunityContent,
    reviewInnovationSubmission,
    sendCommunityChatMessage,
    updateCommunityReportStatus,
    updateInnovationSubmission,
    updateCommunityPost,
    toggleInnovationLike,
    togglePostBookmark,
    togglePostReaction,
    validateCommunityAttachment,
} from "./communityInnovation.service";

class MemoryStorage {
    values = new Map();
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, value); }
    removeItem(key) { this.values.delete(key); }
    clear() { this.values.clear(); }
}

let id = 0;

const student = { id: "student-a", fullName: "Demo Student", role: "STUDENT" };
const otherStudent = { id: "student-b", fullName: "Other Student", role: "STUDENT" };
const submission = {
    title: "Community learning garden",
    founderName: "Demo Student",
    category: "Education",
    description: "A fictional peer-learning project.",
    problem: "Students need more study support.",
    solution: "Create small peer study groups.",
    beneficiaries: "University students",
    stage: "Concept",
    location: "Demo University",
    contactEmail: "",
};

beforeEach(() => {
    id = 0;
    Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
    Object.defineProperty(globalThis, "crypto", { value: { randomUUID: () => `test-id-${++id}` }, configurable: true });
});

describe("community and innovation demo services", () => {
    it("keeps memberships independent and persistent per account", () => {
        expect(joinCommunity("student-voice", student.id)).toBe(true);
        expect(joinCommunity("doctor-healthcare", student.id)).toBe(true);
        expect(joinCommunity("student-voice", otherStudent.id)).toBe(true);
        expect(leaveCommunity("student-voice", student.id)).toBe(true);

        expect(getCommunityMemberships(student.id)).toEqual(["doctor-healthcare"]);
        expect(getCommunityMemberships(otherStudent.id)).toEqual(["student-voice"]);
    });

    it("requires membership to publish and enforces post ownership on updates", () => {
        expect(createCommunityPost(null)).toBeNull();
        expect(createCommunityPost({
            communityId: "student-voice",
            user: student,
            title: "Study group",
            body: "Let's learn together.",
        })).toBeNull();

        joinCommunity("student-voice", student.id);
        expect(createCommunityPost({
            communityId: "student-voice",
            user: student,
            title: "Invalid attachment",
            body: "This should not be stored.",
            attachment: { name: "oversized.png", kind: "image", type: "image/png", size: 3 * 1024 * 1024 },
        })).toBeNull();
        const post = createCommunityPost({
            communityId: "student-voice",
            user: student,
            title: "Study group",
            body: "Let's learn together.",
        });
        expect(post).toMatchObject({ communityId: "student-voice", authorId: student.id });
        expect(updateCommunityPost(post.id, otherStudent.id, { title: "Changed", body: "Changed" })).toBe(false);
        expect(updateCommunityPost(post.id, student.id, null)).toBe(false);
        expect(updateCommunityPost(post.id, student.id, { title: "Updated", body: "Updated description" })).toBe(true);
        expect(getCommunityPosts("student-voice")[0].title).toBe("Updated");
    });

    it("persists reactions and bookmarks and enforces delete ownership", () => {
        joinCommunity("student-voice", student.id);
        const post = createCommunityPost({ communityId: "student-voice", user: student, title: "Shared study notes", body: "Fictional notes for the test." });
        const comment = addPostComment(post.id, student, "A demo comment.");

        expect(togglePostReaction(post.id, student.id, "love")).toBe(true);
        expect(togglePostBookmark(post.id, student.id)).toBe(true);
        expect(getCommunityPosts("student-voice")[0]).toMatchObject({ reactions: { love: [student.id] }, bookmarkedBy: [student.id] });
        expect(deletePostComment(post.id, comment.id, otherStudent.id, otherStudent.role)).toBe(false);
        expect(deletePostComment(post.id, comment.id, student.id, student.role)).toBe(true);
        expect(deleteCommunityPost(post.id, otherStudent.id, otherStudent.role)).toBe(false);
        expect(deleteCommunityPost(post.id, student.id, student.role)).toBe(true);
        expect(getCommunityPosts("student-voice").some((item) => item.id === post.id)).toBe(false);
    });

    it("persists comments, reports and restricts report review to admin roles", () => {
        joinCommunity("student-voice", student.id);
        const post = createCommunityPost({ communityId: "student-voice", user: student, title: "Question", body: "A demo post." });
        expect(addPostComment(post.id, otherStudent, "A helpful answer.")).toMatchObject({ authorId: otherStudent.id });
        expect(reportCommunityContent({ user: otherStudent, contentId: post.id, contentType: "post", reason: "Needs moderator review." })).toBe(true);
        const [report] = getCommunityReports();

        expect(updateCommunityReportStatus(report.id, "Closed", "STUDENT")).toBe(false);
        expect(updateCommunityReportStatus(report.id, "Closed", "ADMIN")).toBe(true);
        expect(getCommunityReports()[0].status).toBe("Closed");
        expect(reportCommunityContent({ user: student, contentId: "profile-hana", contentType: "user", reason: "Test member report." })).toBe(true);
        expect(getCommunityReports()[0].contentType).toBe("user");
    });

    it("requires membership to send demo chat messages and retains community history", () => {
        expect(sendCommunityChatMessage("student-voice", student, "Hello")).toBeNull();
        joinCommunity("student-voice", student.id);
        expect(sendCommunityChatMessage("student-voice", student, "Hello")).toMatchObject({ senderId: student.id });
        expect(getCommunityChatMessages("student-voice").at(-1).body).toBe("Hello");
    });

    it("allows submission by a signed-in student but restricts review to admins", () => {
        expect(getInnovationBoardProjects().map((item) => item.status)).toEqual(["Draft", "In Progress"]);
        expect(createInnovationSubmission(null, student)).toBeNull();
        const project = createInnovationSubmission(submission, student);
        expect(project).toMatchObject({ title: submission.title, ownerId: student.id, status: "Pending" });
        expect(getInnovationBoardProjects().some((item) => item.id === project.id)).toBe(true);
        expect(updateInnovationSubmission(project.id, otherStudent, { ...submission, ownerId: otherStudent.id })).toBe(false);
        expect(updateInnovationSubmission(project.id, student, { ...submission, ownerId: otherStudent.id, status: "Approved" })).toBe(true);
        expect(getInnovationBoardProjects().find((item) => item.id === project.id)).toMatchObject({ ownerId: student.id, status: "Pending" });
        expect(reviewInnovationSubmission(project.id, "STUDENT", "Approved")).toBe(false);
        expect(reviewInnovationSubmission(project.id, "ADMIN", "Approved")).toBe(true);
        expect(getInnovationBoardProjects().find((item) => item.id === project.id).status).toBe("Approved");
        expect(reviewInnovationSubmission(project.id, "ADMIN", "Rejected")).toBe(false);
        expect(toggleInnovationLike(project.id, student.id)).toBe(true);
        expect(addInnovationComment(project.id, student, "A demo innovation comment.")).toMatchObject({ authorId: student.id });
        expect(deleteInnovationSubmission(project.id, otherStudent)).toBe(false);
        expect(deleteInnovationSubmission(project.id, student)).toBe(true);
    });

    it("rejects unsupported and oversized attachments", () => {
        expect(validateCommunityAttachment({ name: "payload.exe", type: "application/octet-stream", size: 100 }).valid).toBe(false);
        expect(validateCommunityAttachment({ name: "large.png", type: "image/png", size: 2 * 1024 * 1024 + 1 }).valid).toBe(false);
        expect(validateCommunityAttachment({ name: "valid.pdf", type: "application/pdf", size: 512 }).valid).toBe(true);
        expect(createInnovationSubmission({ ...submission, contactEmail: "invalid-email" }, student)).toBeNull();
    });
});
