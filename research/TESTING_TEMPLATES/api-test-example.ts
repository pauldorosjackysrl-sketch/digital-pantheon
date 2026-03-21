/**
 * Sample API Test with Supertest + Jest
 * 
 * Demonstrates best practices for testing REST APIs
 * 
 * Copy to: src/api/users.test.ts
 */

import request from 'supertest';
import { app } from '../app'; // Your Express app
import { db } from '../db'; // Your database connection

// ==========================================
// Test Suite
// ==========================================
describe('Users API', () => {
  // ==========================================
  // Setup & Teardown
  // ==========================================
  beforeAll(async () => {
    // Connect to test database
    await db.connect();
  });

  afterAll(async () => {
    // Close database connection
    await db.close();
  });

  beforeEach(async () => {
    // Clean up test data before each test
    await db.users.deleteMany();
  });

  afterEach(async () => {
    // Additional cleanup if needed
  });

  // ==========================================
  // GET /api/users
  // ==========================================
  describe('GET /api/users', () => {
    it('should return empty array when no users exist', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual([]);
    });

    it('should return list of users', async () => {
      // Arrange - create test users
      await db.users.create([
        { email: 'john@example.com', name: 'John Doe' },
        { email: 'jane@example.com', name: 'Jane Smith' },
      ]);

      // Act
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      // Assert
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('email');
      expect(response.body[0]).toHaveProperty('name');
    });

    it('should support pagination', async () => {
      // Arrange - create 10 users
      const users = Array.from({ length: 10 }, (_, i) => ({
        email: `user${i}@example.com`,
        name: `User ${i}`,
      }));
      await db.users.create(users);

      // Act - get first page
      const response = await request(app)
        .get('/api/users?page=1&limit=5')
        .expect(200);

      // Assert
      expect(response.body.users).toHaveLength(5);
      expect(response.body.pagination).toEqual({
        page: 1,
        limit: 5,
        total: 10,
        totalPages: 2,
      });
    });
  });

  // ==========================================
  // GET /api/users/:id
  // ==========================================
  describe('GET /api/users/:id', () => {
    it('should return user by id', async () => {
      // Arrange
      const user = await db.users.create({
        email: 'john@example.com',
        name: 'John Doe',
      });

      // Act
      const response = await request(app)
        .get(`/api/users/${user.id}`)
        .expect(200);

      // Assert
      expect(response.body).toMatchObject({
        id: user.id,
        email: 'john@example.com',
        name: 'John Doe',
      });
    });

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get('/api/users/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('User not found');
    });

    it('should return 400 for invalid id format', async () => {
      const response = await request(app)
        .get('/api/users/invalid-id')
        .expect(400);

      expect(response.body.error).toBe('Invalid user ID format');
    });
  });

  // ==========================================
  // POST /api/users
  // ==========================================
  describe('POST /api/users', () => {
    it('should create a new user', async () => {
      // Arrange
      const newUser = {
        email: 'newuser@example.com',
        name: 'New User',
      };

      // Act
      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect('Content-Type', /json/)
        .expect(201);

      // Assert
      expect(response.body).toMatchObject(newUser);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('createdAt');
    });

    it('should return 400 for missing email', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'No Email User' })
        .expect(400);

      expect(response.body.error).toContain('email');
    });

    it('should return 400 for invalid email format', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({
          email: 'invalid-email',
          name: 'Test User',
        })
        .expect(400);

      expect(response.body.error).toContain('email');
    });

    it('should return 409 for duplicate email', async () => {
      // Arrange - create existing user
      await db.users.create({
        email: 'existing@example.com',
        name: 'Existing User',
      });

      // Act - try to create with same email
      const response = await request(app)
        .post('/api/users')
        .send({
          email: 'existing@example.com',
          name: 'New User',
        })
        .expect(409);

      expect(response.body.error).toContain('already exists');
    });
  });

  // ==========================================
  // PUT /api/users/:id
  // ==========================================
  describe('PUT /api/users/:id', () => {
    it('should update user details', async () => {
      // Arrange
      const user = await db.users.create({
        email: 'john@example.com',
        name: 'John Doe',
      });

      // Act
      const response = await request(app)
        .put(`/api/users/${user.id}`)
        .send({ name: 'John Updated' })
        .expect(200);

      // Assert
      expect(response.body.name).toBe('John Updated');
      expect(response.body.email).toBe('john@example.com'); // unchanged
    });

    it('should return 404 for non-existent user', async () => {
      await request(app)
        .put('/api/users/999999')
        .send({ name: 'Updated Name' })
        .expect(404);
    });
  });

  // ==========================================
  // DELETE /api/users/:id
  // ==========================================
  describe('DELETE /api/users/:id', () => {
    it('should delete user', async () => {
      // Arrange
      const user = await db.users.create({
        email: 'delete@example.com',
        name: 'Delete Me',
      });

      // Act
      await request(app)
        .delete(`/api/users/${user.id}`)
        .expect(204);

      // Assert - verify deletion
      const deletedUser = await db.users.findById(user.id);
      expect(deletedUser).toBeNull();
    });

    it('should return 404 for non-existent user', async () => {
      await request(app)
        .delete('/api/users/999999')
        .expect(404);
    });
  });

  // ==========================================
  // Authentication Tests
  // ==========================================
  describe('Authentication', () => {
    it('should reject requests without valid auth token', async () => {
      await request(app)
        .get('/api/users')
        .expect(401);
    });

    it('should accept requests with valid auth token', async () => {
      // Arrange - get valid token
      const token = 'valid-test-token'; // Replace with actual token generation

      // Act
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });

  // ==========================================
  // Rate Limiting Tests
  // ==========================================
  describe('Rate Limiting', () => {
    it('should enforce rate limits', async () => {
      // Make requests up to limit
      for (let i = 0; i < 100; i++) {
        await request(app).get('/api/users');
      }

      // Next request should be rate limited
      const response = await request(app)
        .get('/api/users')
        .expect(429);

      expect(response.body.error).toContain('rate limit');
    });
  });
});
