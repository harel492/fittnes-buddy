import request from "supertest";
import app from "../server.js";
import mongoose from "mongoose";
import User from "../models/User.js";

describe("Auth Endpoints", () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(
      process.env.MONGODB_URI_TEST ||
        "mongodb://localhost:27017/fitness-buddy-test"
    );
  });

  afterAll(async () => {
    // Close database connection
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear users before each test
    await User.deleteMany({});
  });

  describe("POST /api/v1/auth/register", () => {
    it("should register a new user with valid data", async () => {
      const userData = {
        name: "Test User",
        email: "test@example.com",
        password: "TestPass123!",
        age: 25,
        gender: "male",
      };

      const response = await request(app)
        .post("/api/v1/auth/register")
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.user.email).toBe(userData.email);
    });

    it("should return 400 for invalid data", async () => {
      const invalidData = {
        name: "",
        email: "invalid-email",
        password: "123",
        age: 5,
        gender: "invalid",
      };

      const response = await request(app)
        .post("/api/v1/auth/register")
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe("POST /api/v1/auth/login", () => {
    beforeEach(async () => {
      // Create a test user
      await User.create({
        name: "Test User",
        email: "test@example.com",
        password: "TestPass123!",
        age: 25,
        gender: "male",
      });
    });

    it("should login with valid credentials", async () => {
      const credentials = {
        email: "test@example.com",
        password: "TestPass123!",
      };

      const response = await request(app)
        .post("/api/v1/auth/login")
        .send(credentials)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.accessToken).toBeDefined();
      expect(response.body.user).toBeDefined();
    });

    it("should return 401 for invalid credentials", async () => {
      const invalidCredentials = {
        email: "test@example.com",
        password: "wrongpassword",
      };

      const response = await request(app)
        .post("/api/v1/auth/login")
        .send(invalidCredentials)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });
});
