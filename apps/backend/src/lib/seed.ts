import { prisma } from "./prisma.js";
import seedData from "../data/seed-bookmarks.json" with { type: "json" };

interface SeedBookmark {
  title: string;
  url: string;
  favicon: string;
  description: string;
  tags: string[];
  pinned: boolean;
  isArchived: boolean;
  visitCount: number;
  createdAt: string;
  lastVisited: string | null;
}

function normalizeFavicon(favicon: string): string {
  return favicon.startsWith("./") ? favicon.slice(1) : favicon;
}

export async function seedBookmarksForUser(userId: string): Promise<void> {
  const bookmarks = (seedData as { bookmarks: SeedBookmark[] }).bookmarks;

  await prisma.bookmark.createMany({
    data: bookmarks.map((b) => ({
      userId,
      title: b.title,
      url: b.url,
      description: b.description,
      favicon: normalizeFavicon(b.favicon),
      tags: b.tags,
      pinned: b.pinned,
      isArchived: b.isArchived,
      visitCount: b.visitCount,
      createdAt: new Date(b.createdAt),
      lastVisited: b.lastVisited ? new Date(b.lastVisited) : null,
    })),
  });
}
