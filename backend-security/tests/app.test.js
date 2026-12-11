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

afterAll(async () => {
  await mongoose.connection.close();
  server.close();
});

describe("Basic server routes", () => {
  test("GET / says the backend is running", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain("PulseWorks Secure Backend is running");
  });

  test("Unknown route returns 404", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.statusCode).toBe(404);
  });
});