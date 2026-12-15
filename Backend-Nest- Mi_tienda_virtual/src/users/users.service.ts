import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  findAll() {
    return this.userRepository.find({ order: { fullName: 'ASC' } });
  }

  async updateProfile(user: User, dto: UpdateProfileDto) {
    return this.updateUser(user.id, dto);
  }

  async updateUser(
    id: string,
    dto: UpdateUserDto | UpdateProfileDto,
    currentUser?: User,
  ) {
    if (
      'isActive' in dto &&
      id === currentUser?.id &&
      dto.isActive === false
    ) {
      throw new ConflictException('No puedes desactivar tu propia cuenta');
    }
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    Object.assign(user, dto);
    try {
      return await this.userRepository.save(user);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('El correo ya está registrado');
      }
      throw error;
    }
  }

  async deactivate(id: string, currentUser: User) {
    if (id === currentUser.id) {
      throw new ConflictException('No puedes desactivar tu propia cuenta');
    }
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.isActive = false;
    return this.userRepository.save(user);
  }
}
