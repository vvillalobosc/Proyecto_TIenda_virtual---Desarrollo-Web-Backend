import {
  CreateDateColumn,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../auth/entities/user.entity';

export type AccessLogEvent = 'ingreso' | 'salida';

@Entity('access_logs')
@Index(['createdAt'])
export class AccessLog {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'cliente@correo.com' })
  @Column('text')
  userEmail: string;

  @ApiPropertyOptional({ example: '192.0.2.10', nullable: true })
  @Column('varchar', { length: 45, nullable: true })
  ipAddress: string | null;

  @ApiProperty({ enum: ['ingreso', 'salida'], example: 'ingreso' })
  @Column('text')
  event: AccessLogEvent;

  @ApiProperty({ example: 'Chrome 120.0.0.0' })
  @Column('varchar', { length: 100 })
  browser: string;

  @ApiProperty({ type: String, format: 'date-time' })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.accessLogs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'userId' })
  user: User | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @Column('uuid', { nullable: true })
  userId: string | null;
}
