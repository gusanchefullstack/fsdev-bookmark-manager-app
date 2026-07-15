import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { faviconForUrl } from "../lib/favicon.js";
import { requireAuth } from "../middleware/auth.js";

export const bookmarksRouter = Router();
bookmarksRouter.use(requireAuth);

const listQuerySchema = z.object({
  search: z.string().optional(),
  tags: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])),
  archived: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  sort: z.enum(["recent-added", "recent-visited", "most-visited"]).optional(),
});

bookmarksRouter.get("/", async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { search, tags, archived, sort } = parsed.data;

  const bookmarks = await prisma.bookmark.findMany({
    where: {
      userId: req.userId,
      isArchived: archived ?? false,
      ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
      ...(tags.length ? { tags: { hasSome: tags } } : {}),
    },
    orderBy:
      sort === "most-visited"
        ? { visitCount: "desc" }
        : sort === "recent-visited"
          ? { lastVisited: "desc" }
          : { createdAt: "desc" },
  });

  res.json({ bookmarks });
});

const createSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(280),
  url: z.string().url(),
  tags: z.array(z.string()).min(1),
});

bookmarksRouter.post("/", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { title, description, url, tags } = parsed.data;

  const bookmark = await prisma.bookmark.create({
    data: {
      userId: req.userId!,
      title,
      description,
      url,
      tags,
      favicon: faviconForUrl(url),
    },
  });

  res.status(201).json({ bookmark });
});

const updateSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().min(1).max(280).optional(),
  url: z.string().url().optional(),
  tags: z.array(z.string()).min(1).optional(),
  pinned: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});

bookmarksRouter.patch("/:id", async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const existing = await prisma.bookmark.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  const data = { ...parsed.data };
  const favicon = data.url ? faviconForUrl(data.url) : undefined;

  const bookmark = await prisma.bookmark.update({
    where: { id: existing.id },
    data: { ...data, ...(favicon ? { favicon } : {}) },
  });

  res.json({ bookmark });
});

bookmarksRouter.delete("/:id", async (req, res) => {
  const existing = await prisma.bookmark.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) {
    return res.status(404).json({ error: "Bookmark not found" });
  }
  await prisma.bookmark.delete({ where: { id: existing.id } });
  res.status(204).end();
});

bookmarksRouter.post("/:id/visit", async (req, res) => {
  const existing = await prisma.bookmark.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) {
    return res.status(404).json({ error: "Bookmark not found" });
  }
  const bookmark = await prisma.bookmark.update({
    where: { id: existing.id },
    data: { visitCount: { increment: 1 }, lastVisited: new Date() },
  });
  res.json({ bookmark });
});
