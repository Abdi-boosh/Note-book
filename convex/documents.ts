import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

const EMPTY_TIPTAP_DOC = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph" }],
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const docs = await ctx.db
      .query("documents")
      .withIndex("by_user_updated", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    const withCounts = await Promise.all(
      docs.map(async (doc) => {
        const knowledge = await ctx.db
          .query("knowledgeItems")
          .withIndex("by_document_user", (q) =>
            q.eq("documentId", doc._id).eq("userId", userId)
          )
          .collect();

        return {
          ...doc,
          knowledgeCount: knowledge.length,
          activeKnowledgeCount: knowledge.filter((k) => k.isEnabled).length,
        };
      })
    );

    return withCounts;
  },
});

export const get = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) return null;

    return doc;
  },
});

const MAX_TITLE_LEN = 160;
const MAX_CONTENT_JSON_LEN = 500_000;
const MAX_PLAIN_TEXT_LEN = 250_000;

export const create = mutation({
  args: { title: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const now = Date.now();
    const title =
      args.title?.trim().slice(0, MAX_TITLE_LEN) || "Untitled Document";

    return await ctx.db.insert("documents", {
      userId,
      title,
      contentJson: EMPTY_TIPTAP_DOC,
      plainText: "",
      wordCount: 0,
      createdAt: now,
      updatedAt: now,
      lastSavedAt: now,
    });
  },
});

export const rename = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Document not found");
    }

    const now = Date.now();
    const title = args.title.trim().slice(0, MAX_TITLE_LEN) || "Untitled Document";

    await ctx.db.patch(args.documentId, {
      title,
      updatedAt: now,
      lastSavedAt: now,
    });

    return { title, lastSavedAt: now };
  },
});

export const updateContent = mutation({
  args: {
    documentId: v.id("documents"),
    contentJson: v.string(),
    plainText: v.string(),
    wordCount: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Document not found");
    }

    if (args.contentJson.length > MAX_CONTENT_JSON_LEN) {
      throw new Error("Document is too large to save (max 500KB).");
    }
    if (args.plainText.length > MAX_PLAIN_TEXT_LEN) {
      throw new Error("Document text exceeds the maximum supported length.");
    }

    const now = Date.now();
    await ctx.db.patch(args.documentId, {
      contentJson: args.contentJson,
      plainText: args.plainText,
      wordCount: Math.max(0, Math.floor(args.wordCount)),
      updatedAt: now,
      lastSavedAt: now,
    });

    return { lastSavedAt: now };
  },
});

export const remove = mutation({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Document not found");
    }

    const knowledgeItems = await ctx.db
      .query("knowledgeItems")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();
    for (const item of knowledgeItems) {
      await ctx.db.delete(item._id);
    }

    const chatMessages = await ctx.db
      .query("chatMessages")
      .withIndex("by_document_created", (q) => q.eq("documentId", args.documentId))
      .collect();
    for (const message of chatMessages) {
      await ctx.db.delete(message._id);
    }

    await ctx.db.delete(args.documentId);
  },
});
