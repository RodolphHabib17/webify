import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  const appServiceMock = {
    getHello: vi.fn(),
    getHealth: vi.fn(),
    getDatabaseHealth: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: appServiceMock,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns the welcome message', () => {
    appServiceMock.getHello.mockReturnValue('Hello World!');

    expect(appController.getHello()).toBe('Hello World!');
    expect(appServiceMock.getHello).toHaveBeenCalledTimes(1);
  });

  it('returns API health information', () => {
    const health = {
      status: 'ok',
      service: 'webify-api',
      message: 'Webify API is running successfully.',
      timestamp: '2026-12-01T20:00:00.000Z',
    };

    appServiceMock.getHealth.mockReturnValue(health);

    expect(appController.getHealth()).toEqual(health);
    expect(appServiceMock.getHealth).toHaveBeenCalledTimes(1);
  });

  it('returns database health information', async () => {
    const databaseHealth = {
      status: 'ok',
      database: 'webify_test',
      message: 'Successfully connected to PostgreSQL.',
    };

    appServiceMock.getDatabaseHealth.mockResolvedValue(databaseHealth);

    await expect(appController.getDatabaseHealth()).resolves.toEqual(
      databaseHealth,
    );

    expect(appServiceMock.getDatabaseHealth).toHaveBeenCalledTimes(1);
  });
});
