import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  documents: defineTable({
    userId: v.id("users"),
    title: v.string(),
    contentJson: v.string(),
    plainText: v.string(),
    wordCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
    lastSavedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_updated", ["userId", "updatedAt"]),

  knowledgeItems: defineTable({
    documentId: v.id("documents"),
    userId: v.id("users"),
    title: v.string(),
    content: v.string(),
    isEnabled: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_document", ["documentId"])
    .index("by_document_user", ["documentId", "userId"]),

  chatMessages: defineTable({
    documentId: v.id("documents"),
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    selectedContext: v.optional(v.string()),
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
    createdAt: v.number(),
  }).index("by_document_created", ["documentId", "createdAt"]),
});
