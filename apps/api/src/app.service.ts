import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  getHealth() {
    return {
      status: 'ok',
      service: 'webify-api',
      message: 'Webify API is running successfully.',
      timestamp: new Date().toISOString(),
    };
  }

  async getDatabaseHealth() {
    const result = await this.prisma.$queryRaw<
      { database: string }[]
    >`SELECT current_database() AS database`;

    return {
      status: 'ok',
      database: result[0]?.database,
      message: 'Successfully connected to PostgreSQL.',
    };
  }
}
