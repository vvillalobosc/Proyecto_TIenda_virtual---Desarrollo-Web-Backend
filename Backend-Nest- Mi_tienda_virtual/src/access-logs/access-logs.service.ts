import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { AccessLog, AccessLogEvent } from './access-log.entity';

@Injectable()
export class AccessLogsService {
  constructor(
    @InjectRepository(AccessLog)
    private readonly accessLogRepository: Repository<AccessLog>,
  ) {}

  async record(
    user: Pick<User, 'id' | 'email'>,
    event: AccessLogEvent,
    ipAddress: string | null,
    userAgent: string | undefined,
  ): Promise<void> {
    await this.accessLogRepository.save(
      this.accessLogRepository.create({
        user,
        userId: user.id,
        userEmail: user.email,
        event,
        ipAddress: ipAddress?.slice(0, 45) || null,
        browser: this.getBrowser(userAgent),
      }),
    );
  }

  findRecent(): Promise<AccessLog[]> {
    return this.accessLogRepository.find({
      relations: { user: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  }

  private getBrowser(userAgent?: string): string {
    if (!userAgent) return 'Desconocido';

    const patterns: Array<[RegExp, string]> = [
      [/(?:edg|edga|edgios)\/([\d.]+)/i, 'Microsoft Edge'],
      [/(?:opr)\/([\d.]+)/i, 'Opera'],
      [/(?:firefox|fxios)\/([\d.]+)/i, 'Firefox'],
      [/(?:chrome|crios)\/([\d.]+)/i, 'Chrome'],
      [/version\/([\d.]+).*safari/i, 'Safari'],
    ];

    for (const [pattern, name] of patterns) {
      const version = userAgent.match(pattern)?.[1];
      if (version) return `${name} ${version}`;
    }

    return 'Otro navegador';
  }
}
