import { resolveLanguage } from "../i18n";
const unavailableContent = "Content unavailable.";
export function resolveLocalizedText(content, language, fallbackLanguage = "en") {
    if (typeof content === "string")
        return content;
    const requestedLanguage = resolveLanguage(language);
    const candidates = [
        content[requestedLanguage],
        content[fallbackLanguage],
        content.en,
        ...Object.values(content),
    ];
    return candidates.find((candidate) => typeof candidate === "string" && candidate.trim().length > 0)?.trim()
        ?? unavailableContent;
}
