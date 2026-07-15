import crypto from "node:crypto";

interface FakeUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatarUrl: string | null;
  resetToken: string | null;
  resetTokenExpiry: Date | null;
  createdAt: Date;
}

interface FakeBookmark {
  id: string;
  userId: string;
  title: string;
  url: string;
  description: string;
  favicon: string;
  tags: string[];
  pinned: boolean;
  isArchived: boolean;
  visitCount: number;
  createdAt: Date;
  lastVisited: Date | null;
}

let users: FakeUser[] = [];
let bookmarks: FakeBookmark[] = [];

export function resetFakeDb() {
  users = [];
  bookmarks = [];
}

export const fakePrisma = {
  user: {
    async findUnique({ where }: { where: { email?: string; id?: string } }) {
      if (where.email) return users.find((u) => u.email === where.email) ?? null;
      if (where.id) return users.find((u) => u.id === where.id) ?? null;
      return null;
    },
    async findFirst({ where }: { where: { resetToken?: string } }) {
      return users.find((u) => u.resetToken && u.resetToken === where.resetToken) ?? null;
    },
    async create({ data }: { data: Partial<FakeUser> }) {
      const user: FakeUser = {
        id: crypto.randomUUID(),
        email: data.email!,
        passwordHash: data.passwordHash!,
        name: data.name!,
        avatarUrl: data.avatarUrl ?? null,
        resetToken: null,
        resetTokenExpiry: null,
        createdAt: new Date(),
      };
      users.push(user);
      return user;
    },
    async update({ where, data }: { where: { id: string }; data: Partial<FakeUser> }) {
      const user = users.find((u) => u.id === where.id)!;
      Object.assign(user, data);
      return user;
    },
  },
  bookmark: {
    async createMany({ data }: { data: Partial<FakeBookmark>[] }) {
      const created = data.map((b) => ({
        id: crypto.randomUUID(),
        userId: b.userId!,
        title: b.title!,
        url: b.url!,
        description: b.description!,
        favicon: b.favicon!,
        tags: b.tags ?? [],
        pinned: b.pinned ?? false,
        isArchived: b.isArchived ?? false,
        visitCount: b.visitCount ?? 0,
        createdAt: b.createdAt ?? new Date(),
        lastVisited: b.lastVisited ?? null,
      }));
      bookmarks.push(...created);
      return { count: created.length };
    },
    async create({ data }: { data: Partial<FakeBookmark> }) {
      const bookmark: FakeBookmark = {
        id: crypto.randomUUID(),
        userId: data.userId!,
        title: data.title!,
        description: data.description!,
        url: data.url!,
        favicon: data.favicon ?? "",
        tags: data.tags ?? [],
        pinned: false,
        isArchived: false,
        visitCount: 0,
        createdAt: new Date(),
        lastVisited: null,
      };
      bookmarks.push(bookmark);
      return bookmark;
    },
    async findMany({
      where,
      orderBy,
    }: {
      where: { userId: string; isArchived: boolean; title?: { contains: string }; tags?: { hasSome: string[] } };
      orderBy?: Record<string, "asc" | "desc">;
    }) {
      let result = bookmarks.filter(
        (b) => b.userId === where.userId && b.isArchived === where.isArchived,
      );
      if (where.title) {
        const needle = where.title.contains.toLowerCase();
        result = result.filter((b) => b.title.toLowerCase().includes(needle));
      }
      if (where.tags) {
        result = result.filter((b) => b.tags.some((t) => where.tags!.hasSome.includes(t)));
      }
      if (orderBy) {
        const [key, direction] = Object.entries(orderBy)[0] as [keyof FakeBookmark, "asc" | "desc"];
        result = [...result].sort((a, b) => {
          const av = a[key];
          const bv = b[key];
          const an = av instanceof Date ? av.getTime() : (av ?? 0);
          const bn = bv instanceof Date ? bv.getTime() : (bv ?? 0);
          return direction === "desc" ? (bn as number) - (an as number) : (an as number) - (bn as number);
        });
      }
      return result;
    },
    async findFirst({ where }: { where: { id: string; userId: string } }) {
      return bookmarks.find((b) => b.id === where.id && b.userId === where.userId) ?? null;
    },
    async update({ where, data }: { where: { id: string }; data: Record<string, unknown> }) {
      const bookmark = bookmarks.find((b) => b.id === where.id)!;
      const { visitCount, ...rest } = data as { visitCount?: { increment: number } };
      if (visitCount?.increment) {
        bookmark.visitCount += visitCount.increment;
      }
      Object.assign(bookmark, rest);
      return bookmark;
    },
    async delete({ where }: { where: { id: string } }) {
      bookmarks = bookmarks.filter((b) => b.id !== where.id);
      return null;
    },
  },
};
