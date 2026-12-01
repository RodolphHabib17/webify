import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppController } from '../src/app.controller.js';
import { AppService } from '../src/app.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('AppController (HTTP integration)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    $queryRaw: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / returns the welcome message', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('GET /health returns API health information', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      service: 'webify-api',
      message: 'Webify API is running successfully.',
    });

    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
  });

  it('GET /health/database returns database health information', async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ database: 'webify_test' }]);

    const response = await request(app.getHttpServer())
      .get('/health/database')
      .expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      database: 'webify_test',
      message: 'Successfully connected to PostgreSQL.',
    });

    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });
});
