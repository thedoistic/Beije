import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { NotFoundException, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';

describe('UserController', () => {
  let controller: UserController;
  let mockUserService: any;

  beforeEach(async () => {
    mockUserService = {
      register: jest.fn(),
      verifyEmail: jest.fn(),
      checkVerification: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
      };

      const expectedResult = {
        message: 'Registration successful. Please check your email for verification.',
      };

      mockUserService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(createUserDto);

      expect(mockUserService.register).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(expectedResult);
    });

    it('should handle registration with different email formats', async () => {
      const testCases = [
        { username: 'user1', email: 'user1@gmail.com' },
        { username: 'user2', email: 'user2@company.co.uk' },
        { username: 'user3', email: 'user.name+tag@example.com' },
      ];

      for (const dto of testCases) {
        mockUserService.register.mockResolvedValue({
          message: 'Registration successful. Please check your email for verification.',
        });

        await controller.register(dto);

        expect(mockUserService.register).toHaveBeenCalledWith(dto);
      }
    });

    it('should propagate errors from service', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
      };

      mockUserService.register.mockRejectedValue(new Error('Database error'));

      await expect(controller.register(createUserDto)).rejects.toThrow('Database error');
    });
  });

  describe('verifyEmail', () => {
    it('should verify email successfully with valid credentials', async () => {
      const username = 'testuser';
      const verificationToken = 'valid-token-123';

      mockUserService.verifyEmail.mockResolvedValue(undefined);

      const result = await controller.verifyEmail(username, verificationToken);

      expect(mockUserService.verifyEmail).toHaveBeenCalledWith(username, verificationToken);
      expect(result).toEqual({ message: 'Email verified successfully' });
    });

    it('should throw 404 when user not found', async () => {
      const username = 'nonexistent';
      const verificationToken = 'some-token';

      const notFoundError = new NotFoundException('User not found');
      Object.defineProperty(notFoundError, 'status', {
        value: HttpStatus.NOT_FOUND,
        writable: false,
      });
      mockUserService.verifyEmail.mockRejectedValue(notFoundError);

      await expect(
        controller.verifyEmail(username, verificationToken),
      ).rejects.toThrow(HttpException);

      try {
        await controller.verifyEmail(username, verificationToken);
      } catch (error) {
        expect(error.message).toBe('User not found');
        expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });

    it('should throw 400 for invalid verification token', async () => {
      const username = 'testuser';
      const invalidToken = 'invalid-token';

      const badRequestError = new BadRequestException('Invalid verification token');
      Object.defineProperty(badRequestError, 'status', {
        value: HttpStatus.BAD_REQUEST,
        writable: false,
      });
      mockUserService.verifyEmail.mockRejectedValue(badRequestError);

      await expect(
        controller.verifyEmail(username, invalidToken),
      ).rejects.toThrow(HttpException);

      try {
        await controller.verifyEmail(username, invalidToken);
      } catch (error) {
        expect(error.message).toBe('Invalid verification token');
        expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });

    it('should handle special characters in username', async () => {
      const username = 'user-with.special_chars';
      const verificationToken = 'token-123';

      mockUserService.verifyEmail.mockResolvedValue(undefined);

      const result = await controller.verifyEmail(username, verificationToken);

      expect(mockUserService.verifyEmail).toHaveBeenCalledWith(username, verificationToken);
      expect(result).toEqual({ message: 'Email verified successfully' });
    });

    it('should handle long verification tokens', async () => {
      const username = 'testuser';
      const longToken = 'a'.repeat(64); // 64 character token

      mockUserService.verifyEmail.mockResolvedValue(undefined);

      const result = await controller.verifyEmail(username, longToken);

      expect(mockUserService.verifyEmail).toHaveBeenCalledWith(username, longToken);
      expect(result).toEqual({ message: 'Email verified successfully' });
    });
  });

  describe('checkVerification', () => {
    it('should return verified message for verified user', async () => {
      const username = 'verifieduser';

      mockUserService.checkVerification.mockResolvedValue(true);

      const result = await controller.checkVerification(username);

      expect(mockUserService.checkVerification).toHaveBeenCalledWith(username);
      expect(result).toEqual({ message: 'user is verified' });
    });

    it('should return not verified message for unverified user', async () => {
      const username = 'unverifieduser';

      mockUserService.checkVerification.mockResolvedValue(false);

      const result = await controller.checkVerification(username);

      expect(mockUserService.checkVerification).toHaveBeenCalledWith(username);
      expect(result).toEqual({ message: 'user is not verified' });
    });

    it('should throw 404 when user not found', async () => {
      const username = 'nonexistent';

      mockUserService.checkVerification.mockRejectedValue(
        new NotFoundException('User not found'),
      );

      await expect(controller.checkVerification(username)).rejects.toThrow(HttpException);

      try {
        await controller.checkVerification(username);
      } catch (error) {
        expect(error.message).toBe('User not found');
        expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });

    it('should handle multiple status checks', async () => {
      const username = 'testuser';

      mockUserService.checkVerification
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);

      const result1 = await controller.checkVerification(username);
      expect(result1.message).toBe('user is not verified');

      const result2 = await controller.checkVerification(username);
      expect(result2.message).toBe('user is verified');
    });
  });

  describe('end-to-end controller flow', () => {
    it('should handle complete user registration and verification flow', async () => {
      const createUserDto: CreateUserDto = {
        username: 'e2euser',
        email: 'e2e@example.com',
      };
      const verificationToken = 'generated-token-123';

      // Step 1: Register user
      mockUserService.register.mockResolvedValue({
        message: 'Registration successful. Please check your email for verification.',
      });

      const registerResult = await controller.register(createUserDto);
      expect(registerResult.message).toContain('Registration successful');

      // Step 2: Check verification status (should be not verified)
      mockUserService.checkVerification.mockResolvedValue(false);
      const checkResult1 = await controller.checkVerification(createUserDto.username);
      expect(checkResult1.message).toBe('user is not verified');

      // Step 3: Verify email
      mockUserService.verifyEmail.mockResolvedValue(undefined);
      const verifyResult = await controller.verifyEmail(createUserDto.username, verificationToken);
      expect(verifyResult.message).toBe('Email verified successfully');

      // Step 4: Check verification status (should be verified)
      mockUserService.checkVerification.mockResolvedValue(true);
      const checkResult2 = await controller.checkVerification(createUserDto.username);
      expect(checkResult2.message).toBe('user is verified');
    });
  });
});

