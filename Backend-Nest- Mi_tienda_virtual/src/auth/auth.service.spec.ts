import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import axios from 'axios';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { AuthService } from './auth.service';
import { MailService } from './mail.service';
import { AccessLogsService } from '../access-logs/access-logs.service';

jest.mock('axios');

describe('AuthService access history', () => {
  const mockedAxiosPost = jest.mocked(axios.post);

  const createFixture = (user: User) => {
    const userRepository = {
      findOne: jest.fn().mockResolvedValue(user),
      save: jest.fn(async (entity: User) => entity),
    };
    const jwtService = { sign: jest.fn().mockReturnValue('signed-jwt') };
    const configService = {
      get: jest.fn((key: string) =>
        key === 'TURNSTILE_SECRET_KEY' ? 'test-secret' : undefined,
      ),
    };
    const mailService = {} as MailService;
    const accessLogsService = { record: jest.fn().mockResolvedValue(undefined) };
    const service = new AuthService(
      userRepository as unknown as Repository<User>,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
      mailService,
      accessLogsService as unknown as AccessLogsService,
    );

    return { service, accessLogsService };
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxiosPost.mockResolvedValue({
      data: { success: true },
    } as never);
  });

  it('records an ingreso after valid credentials and Turnstile', async () => {
    const user = Object.assign(new User(), {
      id: 'user-id',
      email: 'cliente@example.com',
      fullName: 'Cliente',
      isActive: true,
      roles: ['user'],
      password: bcrypt.hashSync('Password1', 4),
      failedLoginAttempts: 0,
      loginLockedUntil: null,
    });
    const { service, accessLogsService } = createFixture(user);

    const response = await service.login(
      {
        email: user.email,
        password: 'Password1',
        turnstileToken: 'valid-turnstile-token',
      },
      { ipAddress: '192.0.2.10', userAgent: 'Chrome 120' },
    );

    expect(response.token).toBe('signed-jwt');
    expect(accessLogsService.record).toHaveBeenCalledWith(
      user,
      'ingreso',
      '192.0.2.10',
      'Chrome 120',
    );
  });

  it('records a salida when the authenticated user logs out', async () => {
    const user = Object.assign(new User(), {
      id: 'user-id',
      email: 'cliente@example.com',
    });
    const { service, accessLogsService } = createFixture(user);

    await service.logout(user, {
      ipAddress: '192.0.2.10',
      userAgent: 'Firefox 120',
    });

    expect(accessLogsService.record).toHaveBeenCalledWith(
      user,
      'salida',
      '192.0.2.10',
      'Firefox 120',
    );
  });

  it('locks the account on the third wrong password attempt for 15 minutes', async () => {
    const user = Object.assign(new User(), {
      id: 'user-id',
      email: 'cliente@example.com',
      fullName: 'Cliente',
      isActive: true,
      roles: ['user'],
      password: bcrypt.hashSync('Password1', 4),
      failedLoginAttempts: 0,
      loginLockedUntil: null,
    });
    const { service } = createFixture(user);
    const login = () =>
      service.login(
        {
          email: user.email,
          password: 'WrongPassword1',
          turnstileToken: 'valid-turnstile-token',
        },
        { ipAddress: '192.0.2.10' },
      );

    await expect(login()).rejects.toMatchObject({ status: 401 });
    expect(user.failedLoginAttempts).toBe(1);

    await expect(login()).rejects.toMatchObject({ status: 401 });
    expect(user.failedLoginAttempts).toBe(2);
    expect(user.loginLockedUntil).toBeNull();

    const beforeThirdAttempt = Date.now();
    await expect(login()).rejects.toMatchObject({ status: 429 });
    expect(user.failedLoginAttempts).toBe(3);
    expect(user.loginLockedUntil?.getTime()).toBeGreaterThanOrEqual(
      beforeThirdAttempt + 15 * 60 * 1000,
    );
    expect(user.loginLockedUntil?.getTime()).toBeLessThanOrEqual(
      Date.now() + 15 * 60 * 1000,
    );

    await expect(login()).rejects.toMatchObject({ status: 429 });
    expect(user.failedLoginAttempts).toBe(3);
  });
});
