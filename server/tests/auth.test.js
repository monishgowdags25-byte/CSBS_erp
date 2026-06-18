const request = require('supertest');
const bcrypt = require('bcryptjs');
const server = require('../server');
const db = require('../config/db');

// Mock node-postgres DB client
jest.mock('../config/db', () => {
  const mockQuery = jest.fn();
  return {
    query: mockQuery,
    initDB: jest.fn().mockResolvedValue()
  };
});

afterAll((done) => {
  server.close(done);
});

describe('Authentication & Authorization Integration Tests (PostgreSQL Mocked)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should allow successful login with correct email and password', async () => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Student@123', salt);

    const mockUserRow = {
      id: 'mockuser123',
      username: 'teststudent',
      email: 'teststudent@pesce.ac.in',
      password: hashedPassword,
      role: 'Student',
      isActive: true
    };

    // Mock SQL select query response
    db.query.mockResolvedValue({
      rows: [mockUserRow]
    });

    const response = await request(server)
      .post('/api/v1/auth/login')
      .send({
        email: 'teststudent@pesce.ac.in',
        password: 'Student@123'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body.user).toHaveProperty('role', 'Student');
  });

  it('should reject login for invalid credentials', async () => {
    // Mock user not found (empty rows)
    db.query.mockResolvedValue({
      rows: []
    });

    const response = await request(server)
      .post('/api/v1/auth/login')
      .send({
        email: 'nonexistent@pesce.ac.in',
        password: 'WrongPassword'
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('errorCode', 'INVALID_CREDENTIALS');
  });

  it('should block student accounts from accessing HOD registration endpoint', async () => {
    const mockStudentUserRow = {
      id: 'mockstudent123',
      username: 'samplestudent',
      email: 'sample@pesce.ac.in',
      role: 'Student',
      isActive: true
    };

    // Mock search for user during token check (auth middleware query)
    db.query.mockResolvedValue({
      rows: [mockStudentUserRow]
    });

    // Mock JWT token verification
    const jwt = require('jsonwebtoken');
    jest.spyOn(jwt, 'verify').mockReturnValue({ id: 'mockstudent123' });

    const registerRes = await request(server)
      .post('/api/v1/auth/register')
      .set('Authorization', 'Bearer mocktoken')
      .send({
        username: 'newfaculty',
        email: 'newfac@pesce.ac.in',
        password: 'Faculty@123',
        role: 'Faculty'
      });

    expect(registerRes.status).toBe(403);
    expect(registerRes.body).toHaveProperty('success', false);
    expect(registerRes.body).toHaveProperty('errorCode', 'UNAUTHORIZED_ACCESS');
  });
});
