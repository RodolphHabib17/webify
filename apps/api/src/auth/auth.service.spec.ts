import { beforeEach, describe, expect, it, vi } from 'vitest';
import argon2 from 'argon2';
import { ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn(),
  },
}));

describe('AuthService', () => {
  let authService: AuthService;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const registerDto = {
    name: 'John Smith',
    email: 'john@example.com',
    password: 'SecurePassword123',
  };

  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(argon2.hash).mockResolvedValue('argon2id-hash');

    authService = new AuthService(prismaMock as unknown as PrismaService);
  });

  describe('register', () => {
    it('registers a user and returns safe user information', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      prismaMock.user.create.mockResolvedValue({
        id: 'user-uuid',
        email: registerDto.email,
        status: 'PENDING_VERIFICATION',
        createdAt: new Date('2026-12-05T12:00:00.000Z'),
        profile: {
          firstName: 'John',
          lastName: 'Smith',
        },
      });

      const result = await authService.register(registerDto);

      expect(argon2.hash).toHaveBeenCalledWith(
        registerDto.password,
        expect.objectContaining({
          type: argon2.argon2id,
        }),
      );

      expect(prismaMock.user.create).toHaveBeenCalledWith({
        data: {
          email: registerDto.email,
          passwordHash: 'argon2id-hash',
          profile: {
            create: {
              firstName: 'John',
              lastName: 'Smith',
            },
          },
        },
        select: {
          id: true,
          email: true,
          status: true,
          createdAt: true,
          profile: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      expect(result).toMatchObject({
        message: 'Account registered successfully.',
        user: {
          id: 'user-uuid',
          email: registerDto.email,
          status: 'PENDING_VERIFICATION',
          profile: {
            firstName: 'John',
            lastName: 'Smith',
          },
        },
      });

      expect(result.user).not.toHaveProperty('password');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('rejects registration when the email already exists', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'existing-user-uuid',
      });

      await expect(authService.register(registerDto)).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(prismaMock.user.create).not.toHaveBeenCalled();
      expect(argon2.hash).not.toHaveBeenCalled();
    });

    it('stores the password hash instead of the original password', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      prismaMock.user.create.mockResolvedValue({
        id: 'user-uuid',
        email: registerDto.email,
        status: 'PENDING_VERIFICATION',
        createdAt: new Date(),
        profile: {
          firstName: 'John',
          lastName: 'Smith',
        },
      });

      await authService.register(registerDto);

      const createArguments = prismaMock.user.create.mock.calls[0][0];

      expect(createArguments.data.passwordHash).toBe('argon2id-hash');
      expect(createArguments.data.passwordHash).not.toBe(registerDto.password);
    });

    it('handles names containing only a first name', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      prismaMock.user.create.mockResolvedValue({
        id: 'user-uuid',
        email: 'john@example.com',
        status: 'PENDING_VERIFICATION',
        createdAt: new Date(),
        profile: {
          firstName: 'John',
          lastName: null,
        },
      });

      await authService.register({
        ...registerDto,
        name: 'John',
      });

      expect(prismaMock.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            profile: {
              create: {
                firstName: 'John',
                lastName: null,
              },
            },
          }),
        }),
      );
    });

    it('propagates unexpected database errors', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(authService.register(registerDto)).rejects.toThrow(
        'Database connection failed',
      );
    });
  });
});
