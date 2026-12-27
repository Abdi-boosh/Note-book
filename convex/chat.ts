import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) return [];

    return await ctx.db
      .query("chatMessages")
      .withIndex("by_document_created", (q) => q.eq("documentId", args.documentId))
      .order("asc")
      .collect();
  },
});

export const updateEditStatus = mutation({
  args: {
    messageId: v.id("chatMessages"),
    status: v.union(v.literal("applied"), v.literal("dismissed")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const message = await ctx.db.get(args.messageId);
    if (!message || message.userId !== userId) {
      throw new Error("Message not found");
    }
    if (!message.proposedEdit) return;

    await ctx.db.patch(args.messageId, {
      proposedEdit: {
        ...message.proposedEdit,
        status: args.status,
      },
    });
  },
});

export const clearByDocument = mutation({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Document not found");
    }

    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_document_created", (q) => q.eq("documentId", args.documentId))
      .collect();

    for (const msg of messages) {
      await ctx.db.delete(msg._id);
    }
  },
});

export const getPromptContext = internalQuery({
  args: {
    documentId: v.id("documents"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.documentId);
    if (!doc || doc.userId !== args.userId) {
      throw new Error("Document not found");
    }

    const allKnowledge = await ctx.db
      .query("knowledgeItems")
      .withIndex("by_document_user", (q) =>
        q.eq("documentId", args.documentId).eq("userId", args.userId)
      )
      .collect();

    const activeKnowledge = allKnowledge
      .filter((k) => k.isEnabled)
      .map((k) => ({ title: k.title, content: k.content }));

    const recentMessages = await ctx.db
      .query("chatMessages")
      .withIndex("by_document_created", (q) => q.eq("documentId", args.documentId))
      .order("desc")
      .take(16);

    return {
      document: {
        title: doc.title,
        plainText: doc.plainText,
      },
      knowledge: activeKnowledge,
      history: recentMessages.reverse().map((m) => ({
        role: m.role,
        content: m.content,
      })),
    };
  },
});

export const saveUserMessage = internalMutation({
  args: {
    documentId: v.id("documents"),
    userId: v.id("users"),
    content: v.string(),
    selectedContext: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("chatMessages", {
      documentId: args.documentId,
      userId: args.userId,
      role: "user",
      content: args.content,
      ...(args.selectedContext ? { selectedContext: args.selectedContext } : {}),
      createdAt: Date.now(),
    });
  },
});

export const saveAssistantMessage = internalMutation({
  args: {
    documentId: v.id("documents"),
    userId: v.id("users"),
    content: v.string(),
    proposedEdit: v.optional(
      v.object({
        mode: v.union(
          v.literal("append"),
          v.literal("replace_selection"),
          v.literal("replace_document")
        ),
        summary: v.string(),
        content: v.string(),
        citedKnowledgeTitles: v.array(v.string()),
        status: v.union(
          v.literal("pending"),
          v.literal("applied"),
          v.literal("dismissed")
        ),
      })
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("chatMessages", {
      documentId: args.documentId,
      userId: args.userId,
      role: "assistant",
      content: args.content,
      ...(args.proposedEdit ? { proposedEdit: args.proposedEdit } : {}),
      createdAt: Date.now(),
    });
  },
});
