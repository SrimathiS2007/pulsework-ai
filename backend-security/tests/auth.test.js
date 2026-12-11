require("dotenv").config();

// Use a separate test database, never the live one
process.env.MONGODB_URI = process.env.MONGODB_URI.replace(
  "/pulseworksDB",
  "/pulseworksTestDB"
);
if (!process.env.MONGODB_URI.includes("pulseworksTestDB")) {
  throw new Error("Test database not set, stopping to protect live data");
}

const request = require("supertest");
const mongoose = require("mongoose");
const { app, server } = require("../server");
const User = require("../models/User");

// A new email on every run, so the tests can be run again and again
const testUser = {
  name: "Test User",
  email: `testuser${Date.now()}@example.com`,
  password: "Test@1234",
};

afterAll(async () => {
  await User.deleteOne({ email: testUser.email });
  await mongoose.connection.close();
  server.close();
});

describe("Register", () => {
  test("A new user can register", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe("Registered successfully");
    expect(res.body.user.email).toBe(testUser.email);
  });

  test("The same email cannot register twice", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("Email already registered");
  });

  test("A weak password is rejected", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Weak User", email: "weak@example.com", password: "abc" });
    expect(res.statusCode).toBe(400);
  });
});

describe("Login", () => {
  test("A member with the correct password waits for manager approval", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toBe(202);
    expect(res.body.requiresApproval).toBe(true);
  });

  test("A wrong password is rejected", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "Wrong@1234" });
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toContain("Invalid email or password");
  });

  test("An unknown email is rejected", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "Test@1234" });
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid email or password");
  });
});