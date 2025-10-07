import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/user/entities/user.entity';
import { Repository } from 'typeorm';

describe('Email Verification E2E Tests', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await userRepository.clear();
  });

  describe('POST /user/register', () => {
    it('should register a new user successfully', () => {
      return request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.message).toContain('Registration successful');
          expect(res.body.message).toContain('check your email');
        });
    });

    it('should reject registration with invalid email', () => {
      return request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'testuser',
          email: 'invalid-email',
        })
        .expect(400);
    });

    it('should reject registration with missing username', () => {
      return request(app.getHttpServer())
        .post('/user/register')
        .send({
          email: 'test@example.com',
        })
        .expect(400);
    });

    it('should reject registration with missing email', () => {
      return request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'testuser',
        })
        .expect(400);
    });

    it('should create user with isVerified=false', async () => {
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'newuser',
          email: 'new@example.com',
        })
        .expect(201);

      const user = await userRepository.findOne({ where: { name: 'newuser' } });
      expect(user).toBeDefined();
      expect(user.isVerified).toBe(false);
      expect(user.verificationToken).toBeDefined();
      expect(user.verificationToken).not.toBe('');
    });
  });

  describe('GET /user/verify-email/:username/:token', () => {
    it('should verify email with valid token', async () => {
      // First register a user
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'verifytest',
          email: 'verify@example.com',
        });

      // Get the user and token from database
      const user = await userRepository.findOne({ where: { name: 'verifytest' } });
      expect(user).toBeDefined();
      const token = user.verificationToken;

      // Verify the email
      return request(app.getHttpServer())
        .get(`/user/verify-email/verifytest/${token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('Email verified successfully');
        });
    });

    it('should return 404 for non-existent user', () => {
      return request(app.getHttpServer())
        .get('/user/verify-email/nonexistent/any-token')
        .expect(404);
    });

    it('should return 400 for invalid token', async () => {
      // Register a user
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'tokentest',
          email: 'token@example.com',
        });

      // Try to verify with invalid token
      return request(app.getHttpServer())
        .get('/user/verify-email/tokentest/invalid-token-xyz')
        .expect(400);
    });

    it('should set isVerified to true after verification', async () => {
      // Register user
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'statustest',
          email: 'status@example.com',
        });

      // Get token
      let user = await userRepository.findOne({ where: { name: 'statustest' } });
      const token = user.verificationToken;

      // Verify
      await request(app.getHttpServer())
        .get(`/user/verify-email/statustest/${token}`)
        .expect(200);

      // Check database
      user = await userRepository.findOne({ where: { name: 'statustest' } });
      expect(user.isVerified).toBe(true);
      expect(user.verificationToken).toBeNull();
    });
  });

  describe('GET /user/check-verification/:username', () => {
    it('should return "user is not verified" for unverified user', async () => {
      // Register user
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'checktest',
          email: 'check@example.com',
        });

      // Check status
      return request(app.getHttpServer())
        .get('/user/check-verification/checktest')
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('user is not verified');
        });
    });

    it('should return "user is verified" for verified user', async () => {
      // Register user
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'verifiedcheck',
          email: 'verifiedcheck@example.com',
        });

      // Get token and verify
      const user = await userRepository.findOne({ where: { name: 'verifiedcheck' } });
      const token = user.verificationToken;

      await request(app.getHttpServer())
        .get(`/user/verify-email/verifiedcheck/${token}`)
        .expect(200);

      // Check status
      return request(app.getHttpServer())
        .get('/user/check-verification/verifiedcheck')
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('user is verified');
        });
    });

    it('should return 404 for non-existent user', () => {
      return request(app.getHttpServer())
        .get('/user/check-verification/doesnotexist')
        .expect(404);
    });
  });

  describe('Complete User Flow', () => {
    it('should complete full registration and verification flow', async () => {
      const username = 'flowuser';
      const email = 'flow@example.com';

      // Step 1: Register
      await request(app.getHttpServer())
        .post('/user/register')
        .send({ username, email })
        .expect(201);

      // Step 2: Check initial status (should be not verified)
      await request(app.getHttpServer())
        .get(`/user/check-verification/${username}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('user is not verified');
        });

      // Step 3: Get verification token from database
      const user = await userRepository.findOne({ where: { name: username } });
      expect(user.isVerified).toBe(false);
      const token = user.verificationToken;

      // Step 4: Verify email
      await request(app.getHttpServer())
        .get(`/user/verify-email/${username}/${token}`)
        .expect(200);

      // Step 5: Check final status (should be verified)
      await request(app.getHttpServer())
        .get(`/user/check-verification/${username}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('user is verified');
        });

      // Step 6: Verify in database
      const verifiedUser = await userRepository.findOne({ where: { name: username } });
      expect(verifiedUser.isVerified).toBe(true);
      expect(verifiedUser.verificationToken).toBeNull();
    });

    it('should not allow verification with used token', async () => {
      // Register and verify
      await request(app.getHttpServer())
        .post('/user/register')
        .send({
          username: 'tokenreuse',
          email: 'tokenreuse@example.com',
        });

      const user = await userRepository.findOne({ where: { name: 'tokenreuse' } });
      const token = user.verificationToken;

      // First verification
      await request(app.getHttpServer())
        .get(`/user/verify-email/tokenreuse/${token}`)
        .expect(200);

      // Try to use same token again
      await request(app.getHttpServer())
        .get(`/user/verify-email/tokenreuse/${token}`)
        .expect(400);
    });
  });
});

