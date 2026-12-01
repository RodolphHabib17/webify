import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppService', () => {
  let appService: AppService;
  let prismaService: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaService = {
      $queryRaw: vi.fn(),
    };

    appService = new AppService(prismaService as unknown as PrismaService);
  });

  describe('getHello', () => {
    it('returns the welcome message', () => {
      expect(appService.getHello()).toBe('Hello World!');
    });
  });

  describe('getHealth', () => {
    it('returns the API health information', () => {
      const result = appService.getHealth();

      expect(result).toMatchObject({
        status: 'ok',
        service: 'webify-api',
        message: 'Webify API is running successfully.',
      });

      expect(typeof result.timestamp).toBe('string');
      expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
    });
  });

  describe('getDatabaseHealth', () => {
    it('returns database health information when the query succeeds', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ database: 'webify_test' }]);

      const result = await appService.getDatabaseHealth();

      expect(result).toEqual({
        status: 'ok',
        database: 'webify_test',
        message: 'Successfully connected to PostgreSQL.',
      });

      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it('handles an empty database query result', async () => {
      prismaService.$queryRaw.mockResolvedValue([]);

      const result = await appService.getDatabaseHealth();

      expect(result).toEqual({
        status: 'ok',
        database: undefined,
        message: 'Successfully connected to PostgreSQL.',
      });
    });

    it('propagates database query errors', async () => {
      prismaService.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(appService.getDatabaseHealth()).rejects.toThrow(
        'Database connection failed',
      );
    });
  });
});
