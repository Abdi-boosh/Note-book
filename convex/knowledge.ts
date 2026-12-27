import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

const MAX_KNOWLEDGE_TITLE_LEN = 120;
const MAX_KNOWLEDGE_CONTENT_LEN = 50_000;

export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) return [];

    const items = await ctx.db
      .query("knowledgeItems")
      .withIndex("by_document_user", (q) =>
        q.eq("documentId", args.documentId).eq("userId", userId)
      )
      .collect();

    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const add = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Document not found");
    }

    const title = args.title.trim().slice(0, MAX_KNOWLEDGE_TITLE_LEN);
    const content = args.content.trim();

    if (!title) throw new Error("Please provide a title for this knowledge note.");
    if (!content) throw new Error("Please add some plain-text content.");
    if (content.length > MAX_KNOWLEDGE_CONTENT_LEN) {
      throw new Error("Knowledge item is too large (max 50,000 characters).");
    }

    const now = Date.now();
    return await ctx.db.insert("knowledgeItems", {
      documentId: args.documentId,
      userId,
      title,
      content,
      isEnabled: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    knowledgeId: v.id("knowledgeItems"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    isEnabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const item = await ctx.db.get(args.knowledgeId);
    if (!item || item.userId !== userId) {
      throw new Error("Knowledge item not found");
    }

    const patch: {
      title?: string;
      content?: string;
      isEnabled?: boolean;
      updatedAt: number;
    } = {
      updatedAt: Date.now(),
    };

    if (args.title !== undefined) {
      const nextTitle = args.title.trim().slice(0, MAX_KNOWLEDGE_TITLE_LEN);
      if (!nextTitle) throw new Error("Title cannot be empty.");
      patch.title = nextTitle;
    }

    if (args.content !== undefined) {
      const nextContent = args.content.trim();
      if (!nextContent) throw new Error("Content cannot be empty.");
      if (nextContent.length > MAX_KNOWLEDGE_CONTENT_LEN) {
        throw new Error("Knowledge item is too large (max 50,000 characters).");
      }
      patch.content = nextContent;
    }

    if (args.isEnabled !== undefined) {
      patch.isEnabled = args.isEnabled;
    }

    await ctx.db.patch(args.knowledgeId, patch);
  },
});

export const remove = mutation({
  args: { knowledgeId: v.id("knowledgeItems") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const item = await ctx.db.get(args.knowledgeId);
    if (!item || item.userId !== userId) {
      throw new Error("Knowledge item not found");
    }

    await ctx.db.delete(args.knowledgeId);
  },
});
