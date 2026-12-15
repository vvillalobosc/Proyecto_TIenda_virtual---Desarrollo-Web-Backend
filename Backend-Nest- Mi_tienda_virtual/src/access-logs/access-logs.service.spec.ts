import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { AccessLog } from './access-log.entity';
import { AccessLogsService } from './access-logs.service';

describe('AccessLogsService', () => {
  const createFixture = () => {
    const repository = {
      create: jest.fn((log: Partial<AccessLog>) => log),
      save: jest.fn().mockResolvedValue(undefined),
      find: jest.fn().mockResolvedValue([]),
    };
    const service = new AccessLogsService(
      repository as unknown as Repository<AccessLog>,
    );

    return { service, repository };
  };

  it('records login metadata with a parsed browser name', async () => {
    const { service, repository } = createFixture();
    const user = Object.assign(new User(), {
      id: 'user-id',
      email: 'cliente@example.com',
    });

    await service.record(
      user,
      'ingreso',
      '192.0.2.10',
      'Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36',
    );

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        user,
        userId: 'user-id',
        userEmail: 'cliente@example.com',
        event: 'ingreso',
        ipAddress: '192.0.2.10',
        browser: 'Chrome 120.0.0.0',
      }),
    );
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it('returns at most 200 recent logs with the related user', async () => {
    const { service, repository } = createFixture();

    await service.findRecent();

    expect(repository.find).toHaveBeenCalledWith({
      relations: { user: true },
      order: { createdAt: 'DESC' },
      take: 200,
    });
  });
});
