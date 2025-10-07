import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';
import * as nodemailer from 'nodemailer';

jest.mock('nodemailer');

describe('EmailService', () => {
  let service: EmailService;
  let mockConfigService: any;
  let mockTransporter: any;

  beforeEach(async () => {
    mockTransporter = {
      sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    };

    (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);

    mockConfigService = {
      get: jest.fn((key: string) => {
        const config = {
          EMAIL_USER: 'test@gmail.com',
          EMAIL_PASSWORD: 'test-password',
          APP_URL: 'http://localhost:3000',
        };
        return config[key];
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should create transporter with correct configuration', () => {
      expect(nodemailer.createTransport).toHaveBeenCalledWith({
        service: 'gmail',
        auth: {
          user: 'test@gmail.com',
          pass: 'test-password',
        },
      });
    });

    it('should load email credentials from config service', () => {
      expect(mockConfigService.get).toHaveBeenCalledWith('EMAIL_USER');
      expect(mockConfigService.get).toHaveBeenCalledWith('EMAIL_PASSWORD');
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with correct parameters', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'token-123';

      await service.sendVerificationEmail(email, username, verificationToken);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'test@gmail.com',
          to: email,
          subject: 'Email Verification',
          text: expect.stringContaining(
            `http://localhost:5173/verify-email/${username}/${verificationToken}`,
          ),
          html: expect.stringContaining(verificationToken),
        }),
      );
    });

    it('should include verification URL in email text', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'abc123xyz';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.text).toContain('Please verify your email');
      expect(sentEmail.text).toContain(`/verify-email/${username}/${verificationToken}`);
      expect(sentEmail.html).toContain(verificationToken);
    });

    it('should send email to correct recipient', async () => {
      const email = 'recipient@example.com';
      const username = 'user1';
      const verificationToken = 'token1';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.to).toBe(email);
    });

    it('should use configured sender email', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'token-123';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.from).toBe('test@gmail.com');
    });

    it('should construct correct verification URL', async () => {
      const email = 'user@example.com';
      const username = 'myusername';
      const verificationToken = 'secure-token-456';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      const expectedUrl = 'http://localhost:5173/verify-email/myusername/secure-token-456';
      expect(sentEmail.text).toContain(expectedUrl);
    });

    it('should handle special characters in username', async () => {
      const email = 'user@example.com';
      const username = 'user.name-123';
      const verificationToken = 'token-xyz';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.text).toContain(`/verify-email/${username}/${verificationToken}`);
    });

    it('should handle long verification tokens', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'a'.repeat(64);

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.text).toContain(verificationToken);
    });

    it('should throw error if sendMail fails', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'token-123';

      mockTransporter.sendMail.mockRejectedValue(new Error('SMTP connection failed'));

      await expect(
        service.sendVerificationEmail(email, username, verificationToken),
      ).rejects.toThrow('SMTP connection failed');
    });

    it('should send multiple emails independently', async () => {
      const users = [
        { email: 'user1@example.com', username: 'user1', token: 'token1' },
        { email: 'user2@example.com', username: 'user2', token: 'token2' },
        { email: 'user3@example.com', username: 'user3', token: 'token3' },
      ];

      for (const user of users) {
        await service.sendVerificationEmail(user.email, user.username, user.token);
      }

      expect(mockTransporter.sendMail).toHaveBeenCalledTimes(3);

      users.forEach((user, index) => {
        const sentEmail = mockTransporter.sendMail.mock.calls[index][0];
        expect(sentEmail.to).toBe(user.email);
        expect(sentEmail.text).toContain(user.username);
        expect(sentEmail.text).toContain(user.token);
      });
    });

    it('should set correct email subject', async () => {
      const email = 'user@example.com';
      const username = 'testuser';
      const verificationToken = 'token-123';

      await service.sendVerificationEmail(email, username, verificationToken);

      const sentEmail = mockTransporter.sendMail.mock.calls[0][0];
      expect(sentEmail.subject).toBe('Email Verification');
    });
  });

  describe('configuration variations', () => {
    it('should work with different FRONTEND_URL configurations', async () => {
      const differentUrls = [
        'http://localhost:5173',
        'https://example.com',
        'https://app.production.com',
      ];

      for (const url of differentUrls) {
        mockConfigService.get.mockImplementation((key: string) => {
          if (key === 'FRONTEND_URL') return url;
          if (key === 'EMAIL_USER') return 'test@gmail.com';
          if (key === 'EMAIL_PASSWORD') return 'password';
        });

        const newModule = await Test.createTestingModule({
          providers: [
            EmailService,
            {
              provide: ConfigService,
              useValue: mockConfigService,
            },
          ],
        }).compile();

        const newService = newModule.get<EmailService>(EmailService);

        await newService.sendVerificationEmail('user@test.com', 'user', 'token');

        const sentEmail = mockTransporter.sendMail.mock.calls[mockTransporter.sendMail.mock.calls.length - 1][0];
        expect(sentEmail.text).toContain(url);
      }
    });

    it('should default to localhost:5173 when FRONTEND_URL is not set', async () => {
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'FRONTEND_URL') return undefined;
        if (key === 'EMAIL_USER') return 'test@gmail.com';
        if (key === 'EMAIL_PASSWORD') return 'password';
      });

      const newModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const newService = newModule.get<EmailService>(EmailService);

      await newService.sendVerificationEmail('user@test.com', 'user', 'token');

      const sentEmail = mockTransporter.sendMail.mock.calls[mockTransporter.sendMail.mock.calls.length - 1][0];
      expect(sentEmail.text).toContain('http://localhost:5173');
    });
  });
});

