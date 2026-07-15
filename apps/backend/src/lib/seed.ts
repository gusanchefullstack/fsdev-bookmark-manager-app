import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prisma } from "./prisma.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataJsonPath = path.resolve(__dirname, "../../../../data.json");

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

export async function seedBookmarksForUser(userId: string): Promise<void> {
  const raw = fs.readFileSync(dataJsonPath, "utf-8");
  const { bookmarks } = JSON.parse(raw) as { bookmarks: SeedBookmark[] };

  await prisma.bookmark.createMany({
    data: bookmarks.map((b) => ({
      userId,
      title: b.title,
      url: b.url,
      description: b.description,
      favicon: b.favicon,
      tags: b.tags,
      pinned: b.pinned,
      isArchived: b.isArchived,
      visitCount: b.visitCount,
      createdAt: new Date(b.createdAt),
      lastVisited: b.lastVisited ? new Date(b.lastVisited) : null,
    })),
  });
}
