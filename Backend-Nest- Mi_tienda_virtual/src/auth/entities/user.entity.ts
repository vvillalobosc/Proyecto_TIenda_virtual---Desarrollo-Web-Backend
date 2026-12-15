import { BeforeInsert, BeforeUpdate, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '../../products/entities';
import { AccessLog } from '../../access-logs/access-log.entity';


@Entity('users')
export class User {
    
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('text', {
        unique: true
    })
    email: string;

    @Column('text', {
        select: false
    })
    password: string;

    @Column('text')
    fullName: string;

    @Column('bool', {
        default: true
    })
    isActive: boolean;

    @Column('int', { default: 0, select: false })
    failedLoginAttempts: number;

    @Column('timestamptz', { nullable: true, select: false })
    loginLockedUntil: Date | null;

    @Column('text', { nullable: true, select: false })
    passwordResetTokenHash: string | null;

    @Column('timestamptz', { nullable: true, select: false })
    passwordResetExpiresAt: Date | null;

    @Column('text', {
        array: true,
        default: ['user']
    })
    roles: string[];

    @OneToMany(
        () => Product,
        ( product ) => product.user
    )
    product: Product;

    @OneToMany(() => AccessLog, (accessLog) => accessLog.user)
    accessLogs: AccessLog[];


    @BeforeInsert()
    checkFieldsBeforeInsert() {
        this.email = this.email.toLowerCase().trim();
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate() {
        this.checkFieldsBeforeInsert();   
    }

}
