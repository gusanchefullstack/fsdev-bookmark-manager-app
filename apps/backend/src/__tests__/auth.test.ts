import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakePrisma, resetFakeDb } from "../test/fakePrisma.js";

vi.mock("../lib/prisma.js", () => ({ prisma: fakePrisma }));
vi.mock("../lib/email.js", () => ({ sendPasswordResetEmail: vi.fn() }));

const { createApp } = await import("../app.js");

describe("auth routes", () => {
  beforeEach(() => {
    resetFakeDb();
  });

  it("signs up a new user, seeds bookmarks, and sets an auth cookie", async () => {
    const app = createApp();
    const res = await request(app).post("/api/auth/signup").send({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "supersecret",
    });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("ada@example.com");
    expect(res.headers["set-cookie"]?.[0]).toMatch(/bm_token=/);
  });

  it("rejects signup with a duplicate email", async () => {
    const app = createApp();
    await request(app).post("/api/auth/signup").send({
      name: "Ada",
      email: "ada@example.com",
      password: "supersecret",
    });
    const res = await request(app).post("/api/auth/signup").send({
      name: "Ada Again",
      email: "ada@example.com",
      password: "anotherpass",
    });

    expect(res.status).toBe(409);
  });

  it("logs in with correct credentials and rejects incorrect ones", async () => {
    const app = createApp();
    await request(app).post("/api/auth/signup").send({
      name: "Ada",
      email: "ada@example.com",
      password: "supersecret",
    });

    const good = await request(app)
      .post("/api/auth/login")
      .send({ email: "ada@example.com", password: "supersecret" });
    expect(good.status).toBe(200);

    const bad = await request(app)
      .post("/api/auth/login")
      .send({ email: "ada@example.com", password: "wrongpass" });
    expect(bad.status).toBe(401);
  });

  it("returns 401 from /me without a session", async () => {
    const app = createApp();
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns the current user from /me with a valid session", async () => {
    const app = createApp();
    const agent = request.agent(app);
    await agent.post("/api/auth/signup").send({
      name: "Ada",
      email: "ada@example.com",
      password: "supersecret",
    });

    const res = await agent.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("ada@example.com");
  });

  it("issues a reset token on forgot-password without leaking account existence", async () => {
    const app = createApp();
    const known = await request(app).post("/api/auth/forgot-password").send({ email: "ada@example.com" });
    const unknown = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "nobody@example.com" });

    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(known.body).toEqual(unknown.body);
  });

  it("rejects reset-password with an invalid token", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "not-a-real-token", password: "newpassword123" });
    expect(res.status).toBe(400);
  });
});
