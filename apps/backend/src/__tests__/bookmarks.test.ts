import request from "supertest";
import type { Express } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakePrisma, resetFakeDb } from "../test/fakePrisma.js";

vi.mock("../lib/prisma.js", () => ({ prisma: fakePrisma }));
vi.mock("../lib/email.js", () => ({ sendPasswordResetEmail: vi.fn() }));

const { createApp } = await import("../app.js");

async function signedInAgent(app: Express) {
  const agent = request.agent(app);
  await agent
    .post("/api/auth/signup")
    .send({ name: "Ada", email: "ada@example.com", password: "supersecret" });
  return agent;
}

describe("bookmarks routes", () => {
  beforeEach(() => {
    resetFakeDb();
  });

  it("requires authentication", async () => {
    const app = createApp();
    const res = await request(app).get("/api/bookmarks");
    expect(res.status).toBe(401);
  });

  it("lists the seeded bookmarks from data.json for a new user", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);
    const res = await agent.get("/api/bookmarks");
    expect(res.status).toBe(200);
    expect(res.body.bookmarks.length).toBeGreaterThan(0);
  });

  it("creates a bookmark and finds it via search", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);

    const create = await agent.post("/api/bookmarks").send({
      title: "Unique Test Bookmark",
      description: "A bookmark used only in this test",
      url: "https://example.com/unique",
      tags: ["Testing"],
    });
    expect(create.status).toBe(201);
    expect(create.body.bookmark.favicon).toContain("example.com");

    const search = await agent.get("/api/bookmarks").query({ search: "Unique Test" });
    expect(search.body.bookmarks).toHaveLength(1);
    expect(search.body.bookmarks[0].title).toBe("Unique Test Bookmark");
  });

  it("archives and unarchives a bookmark", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);
    const created = await agent.post("/api/bookmarks").send({
      title: "Archive Me",
      description: "desc",
      url: "https://example.com/archive-me",
      tags: ["Testing"],
    });
    const id = created.body.bookmark.id;

    const archived = await agent.patch(`/api/bookmarks/${id}`).send({ isArchived: true });
    expect(archived.body.bookmark.isArchived).toBe(true);

    const activeList = await agent.get("/api/bookmarks").query({ search: "Archive Me" });
    expect(activeList.body.bookmarks).toHaveLength(0);

    const archivedList = await agent
      .get("/api/bookmarks")
      .query({ search: "Archive Me", archived: "true" });
    expect(archivedList.body.bookmarks).toHaveLength(1);
  });

  it("pins a bookmark", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);
    const created = await agent.post("/api/bookmarks").send({
      title: "Pin Me",
      description: "desc",
      url: "https://example.com/pin-me",
      tags: ["Testing"],
    });

    const pinned = await agent
      .patch(`/api/bookmarks/${created.body.bookmark.id}`)
      .send({ pinned: true });
    expect(pinned.body.bookmark.pinned).toBe(true);
  });

  it("deletes a bookmark", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);
    const created = await agent.post("/api/bookmarks").send({
      title: "Delete Me",
      description: "desc",
      url: "https://example.com/delete-me",
      tags: ["Testing"],
    });

    const del = await agent.delete(`/api/bookmarks/${created.body.bookmark.id}`);
    expect(del.status).toBe(204);

    const search = await agent.get("/api/bookmarks").query({ search: "Delete Me" });
    expect(search.body.bookmarks).toHaveLength(0);
  });

  it("records a visit, incrementing visitCount and setting lastVisited", async () => {
    const app = createApp();
    const agent = await signedInAgent(app);
    const created = await agent.post("/api/bookmarks").send({
      title: "Visit Me",
      description: "desc",
      url: "https://example.com/visit-me",
      tags: ["Testing"],
    });

    const visited = await agent.post(`/api/bookmarks/${created.body.bookmark.id}/visit`);
    expect(visited.body.bookmark.visitCount).toBe(1);
    expect(visited.body.bookmark.lastVisited).not.toBeNull();
  });

  it("returns 404 when acting on another user's bookmark", async () => {
    const app = createApp();
    const agentA = await signedInAgent(app);
    const created = await agentA.post("/api/bookmarks").send({
      title: "Owned by A",
      description: "desc",
      url: "https://example.com/owned-by-a",
      tags: ["Testing"],
    });

    const agentB = request.agent(app);
    await agentB
      .post("/api/auth/signup")
      .send({ name: "Bob", email: "bob@example.com", password: "supersecret" });

    const res = await agentB.delete(`/api/bookmarks/${created.body.bookmark.id}`);
    expect(res.status).toBe(404);
  });
});
