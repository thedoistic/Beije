import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { EmailService } from '../email/email.service';
import { User } from './entities/user.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('UserService', () => {
  let service: UserService;
  let mockUserRepository: any;
  let mockEmailService: any;

  beforeEach(async () => {
    mockUserRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
    };

    mockEmailService = {
      sendVerificationEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user and send verification email', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
      };

      const mockUser = {
        id: 1,
        name: createUserDto.username,
        email: createUserDto.email,
        verificationToken: 'random-token-123',
        isVerified: false,
      };

      mockUserRepository.create.mockReturnValue(mockUser);
      mockUserRepository.save.mockResolvedValue(mockUser);
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);

      const result = await service.register(createUserDto);

      expect(mockUserRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: createUserDto.username,
          email: createUserDto.email,
          isVerified: false,
          verificationToken: expect.any(String),
        }),
      );
      expect(mockUserRepository.save).toHaveBeenCalledWith(mockUser);
      expect(mockEmailService.sendVerificationEmail).toHaveBeenCalledWith(
        createUserDto.email,
        createUserDto.username,
        expect.any(String),
      );
      expect(result.message).toContain('Registration successful');
      expect(result.message).toContain('check your email');
    });

    it('should generate a unique verification token for each user', async () => {
      const createUserDto1 = {
        username: 'user1',
        email: 'user1@example.com',
      };

      const createUserDto2 = {
        username: 'user2',
        email: 'user2@example.com',
      };

      mockUserRepository.create.mockImplementation((data) => data);
      mockUserRepository.save.mockImplementation((user) => Promise.resolve(user));
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);

      await service.register(createUserDto1);
      await service.register(createUserDto2);

      const token1 = mockEmailService.sendVerificationEmail.mock.calls[0][2];
      const token2 = mockEmailService.sendVerificationEmail.mock.calls[1][2];

      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
      expect(token1).not.toBe(token2);
    });

    it('should set isVerified to false for new users', async () => {
      const createUserDto = {
        username: 'newuser',
        email: 'newuser@example.com',
      };

      mockUserRepository.create.mockImplementation((data) => data);
      mockUserRepository.save.mockResolvedValue({});
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);

      await service.register(createUserDto);

      expect(mockUserRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          isVerified: false,
        }),
      );
    });
  });

  describe('verifyEmail', () => {
    it('should throw NotFoundException when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.verifyEmail('nonexistent', 'some-token'),
      ).rejects.toThrow(NotFoundException);

      await expect(
        service.verifyEmail('nonexistent', 'some-token'),
      ).rejects.toThrow('User not found');

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'nonexistent' },
      });
    });

    it('should throw BadRequestException for invalid token', async () => {
      const mockUser = {
        id: 1,
        name: 'testuser',
        email: 'test@example.com',
        verificationToken: 'valid-token-123',
        isVerified: false,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      await expect(
        service.verifyEmail('testuser', 'invalid-token'),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.verifyEmail('testuser', 'invalid-token'),
      ).rejects.toThrow('Invalid verification token');
    });

    it('should verify email successfully with valid token', async () => {
      const mockUser = {
        id: 1,
        name: 'testuser',
        email: 'test@example.com',
        verificationToken: 'valid-token-123',
        isVerified: false,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockUserRepository.save.mockResolvedValue({
        ...mockUser,
        isVerified: true,
        verificationToken: null,
      });

      await service.verifyEmail('testuser', 'valid-token-123');

      expect(mockUser.isVerified).toBe(true);
      expect(mockUser.verificationToken).toBeNull();
      expect(mockUserRepository.save).toHaveBeenCalledWith(mockUser);
    });

    it('should set verificationToken to null after successful verification', async () => {
      const mockUser = {
        id: 1,
        name: 'testuser',
        email: 'test@example.com',
        verificationToken: 'token-to-clear',
        isVerified: false,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockUserRepository.save.mockResolvedValue(mockUser);

      await service.verifyEmail('testuser', 'token-to-clear');

      expect(mockUser.verificationToken).toBeNull();
    });

    it('should handle case-sensitive username', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.verifyEmail('TestUser', 'some-token'),
      ).rejects.toThrow(NotFoundException);

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'TestUser' },
      });
    });
  });

  describe('checkVerification', () => {
    it('should throw NotFoundException when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.checkVerification('nonexistent'),
      ).rejects.toThrow(NotFoundException);

      await expect(
        service.checkVerification('nonexistent'),
      ).rejects.toThrow('User not found');
    });

    it('should return true for verified user', async () => {
      const mockUser = {
        id: 1,
        name: 'verifieduser',
        email: 'verified@example.com',
        verificationToken: null,
        isVerified: true,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.checkVerification('verifieduser');

      expect(result).toBe(true);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'verifieduser' },
      });
    });

    it('should return false for unverified user', async () => {
      const mockUser = {
        id: 1,
        name: 'unverifieduser',
        email: 'unverified@example.com',
        verificationToken: 'pending-token',
        isVerified: false,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.checkVerification('unverifieduser');

      expect(result).toBe(false);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'unverifieduser' },
      });
    });

    it('should handle multiple checks for the same user', async () => {
      const mockUser = {
        id: 1,
        name: 'testuser',
        email: 'test@example.com',
        verificationToken: null,
        isVerified: true,
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result1 = await service.checkVerification('testuser');
      const result2 = await service.checkVerification('testuser');

      expect(result1).toBe(true);
      expect(result2).toBe(true);
      expect(mockUserRepository.findOne).toHaveBeenCalledTimes(2);
    });
  });

  describe('integration tests', () => {
    it('should complete full registration and verification flow', async () => {
      const createUserDto = {
        username: 'flowtest',
        email: 'flowtest@example.com',
      };

      let savedUser: any = null;
      let verificationToken: string = '';

      // Step 1: Register
      mockUserRepository.create.mockImplementation((data) => {
        savedUser = { ...data, id: 1 };
        return savedUser;
      });
      mockUserRepository.save.mockImplementation((user) => {
        verificationToken = user.verificationToken;
        return Promise.resolve(user);
      });
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);

      const registerResult = await service.register(createUserDto);
      expect(registerResult.message).toContain('Registration successful');
      expect(savedUser.isVerified).toBe(false);

      // Step 2: Check verification (should be false)
      mockUserRepository.findOne.mockResolvedValue(savedUser);
      let isVerified = await service.checkVerification('flowtest');
      expect(isVerified).toBe(false);

      // Step 3: Verify email
      await service.verifyEmail('flowtest', verificationToken);
      expect(savedUser.isVerified).toBe(true);
      expect(savedUser.verificationToken).toBeNull();

      // Step 4: Check verification (should be true)
      isVerified = await service.checkVerification('flowtest');
      expect(isVerified).toBe(true);
    });
  });
});
