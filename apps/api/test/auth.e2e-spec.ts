import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import argon2 from 'argon2';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn(),
  },
}));

describe('AuthController (HTTP integration)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const validPayload = {
    name: 'John Smith',
    email: 'john@example.com',
    password: 'SecurePassword123',
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    vi.mocked(argon2.hash).mockResolvedValue('test-argon2-hash');
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: 'user-uuid',
      email: validPayload.email,
      status: 'PENDING_VERIFICATION',
      createdAt: new Date('2026-12-05T12:00:00.000Z'),
      profile: {
        firstName: 'John',
        lastName: 'Smith',
      },
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api/v1');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/v1/auth/register creates an account', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(validPayload)
      .expect(201);

    expect(response.body).toMatchObject({
      message: 'Account registered successfully.',
      user: {
        id: 'user-uuid',
        email: validPayload.email,
        status: 'PENDING_VERIFICATION',
        profile: {
          firstName: 'John',
          lastName: 'Smith',
        },
      },
    });

    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(prismaMock.user.create).toHaveBeenCalledTimes(1);
  });

  it('rejects an invalid email and a password shorter than 12 characters', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        ...validPayload,
        email: 'invalid-email',
        password: 'short',
      })
      .expect(400);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rejects duplicate email addresses', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'existing-user-uuid',
    });

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(validPayload)
      .expect(409);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rejects unexpected properties in the request body', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        ...validPayload,
        role: 'ADMIN',
      })
      .expect(400);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });
});
