import { marked } from "marked";
import DOMPurify from "dompurify";

export const EMPTY_DOC_JSON = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export function parseTiptapContent(contentJson: string) {
  try {
    const parsed = JSON.parse(contentJson);
    if (parsed && typeof parsed === "object" && parsed.type === "doc") {
      return parsed;
    }
    return EMPTY_DOC_JSON;
  } catch {
    return EMPTY_DOC_JSON;
  }
}

export function markdownToSafeHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown, {
    gfm: true,
    breaks: true,
    async: false,
  });
  const htmlString = typeof rawHtml === "string" ? rawHtml : "";

  if (typeof window === "undefined") {
    return "";
  }

  return DOMPurify.sanitize(htmlString, {
    ALLOW_UNKNOWN_PROTOCOLS: false,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
    ALLOWED_TAGS: [
      "p",
      "br",
      "h1",
      "h2",
      "h3",
      "h4",
      "strong",
      "em",
      "u",
      "s",
      "code",
      "pre",
      "blockquote",
      "ul",
      "ol",
      "li",
      "hr",
      "a",
    ],
    ALLOWED_ATTR: ["href", "target", "rel"],
  });
}

export function getDocumentExcerpt(plainText: string, maxLen = 140): string {
  const normalized = plainText.replace(/\s+/g, " ").trim();
  if (!normalized) return "Empty document — click to start writing.";
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen).trimEnd()}…`;
}
