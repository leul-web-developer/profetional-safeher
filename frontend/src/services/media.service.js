export const mediaStorageStatus = "LOCAL_DEMO";

export function validateLocalMediaFile(file, maxBytes = 5_000_000) {
    if (!file) {
        throw new Error("Choose a file to preview.");
    }
    if (file.size > maxBytes) {
        throw new Error(`Choose a file smaller than ${Math.round(maxBytes / 1_000_000)} MB for a temporary preview.`);
    }
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/") && file.type !== "application/pdf") {
        throw new Error("Choose an image, PDF, or video file.");
    }
}

export function createLocalMediaPreview(file, maxBytes = 5_000_000) {
    validateLocalMediaFile(file, maxBytes);
    const previewUrl = URL.createObjectURL(file);
    return Promise.resolve({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        previewUrl,
        storageStatus: mediaStorageStatus,
        createdAt: new Date().toISOString(),
    });
}

export function openLocalMediaPreview(resource) {
    if (!resource?.previewUrl) {
        throw new Error("No local preview is available.");
    }
    window.open(resource.previewUrl, "_blank", "noopener");
}

export function releaseLocalMediaPreview(resource) {
    if (resource?.previewUrl) {
        URL.revokeObjectURL(resource.previewUrl);
    }
}
