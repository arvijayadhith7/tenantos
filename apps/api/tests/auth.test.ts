import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app";
import { connectPlatformDB, getPlatformConnection } from "../src/infrastructure/database/platform-connection";

let mongod: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectPlatformDB(mongod.getUri());
});

afterAll(async () => {
  await getPlatformConnection().close();
  await mongod.stop();
});

describe("Auth Module (Member 1)", () => {
  it("registers, logs in, rotates refresh token, and blocks token reuse", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      email: "nitin@example.com",
      password: "Password@123",
      displayName: "Nitin",
    });
    expect(reg.status).toBe(201);

    const login = await request(app).post("/api/v1/auth/login").send({
      email: "nitin@example.com",
      password: "Password@123",
    });
    expect(login.status).toBe(200);
    const { accessToken, refreshToken } = login.body.data;

    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe("nitin@example.com");

    const refresh = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });
    expect(refresh.status).toBe(200);

    // जुना refreshToken पुन्हा वापरल्यास 401 आला पाहिजे (Reuse Detection)
    const reuse = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });
    expect(reuse.status).toBe(401);
  });
});