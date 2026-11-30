import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { conflictOnUniqueViolation } from '../common/database/pg-errors.js';
import { hashPassword } from '../common/security/password.js';
import { CreateUserInput } from './dto/create-user.input.js';
import { UpdateUserInput } from './dto/update-user.input.js';
import { MacrosResponseDto } from './dto/macros-response.dto.js';
import { UpdateMacrosDto } from './dto/update-macros.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { User } from './entities/user.entity.js';
import { Role } from './enums/role.enum.js';

const EMAIL_TAKEN = 'El email ya está registrado';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) {}

  // Incluye password (que por defecto no se selecciona) para poder verificar el login
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect(['user.password', 'user.twoFASecret'])
      .where('user.email = :email', { email })
      .getOne();
  }

  // Incluye twoFASecret (que por defecto no se selecciona)
  findByIdWithTwoFASecret(id: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.twoFASecret')
      .where('user.id = :id', { id })
      .getOne();
  }

  async saveTwoFASecret(id: string, secret: string): Promise<void> {
    await this.usersRepository.update(id, { twoFASecret: secret });
  }

  async activateTwoFA(id: string): Promise<void> {
    await this.usersRepository.update(id, { twoFAEnabled: true });
  }

  // Actualiza solo las metas enviadas y devuelve las cuatro metas resultantes
  async updateMacros(
    id: string,
    dto: UpdateMacrosDto,
  ): Promise<MacrosResponseDto> {
    // El DTO puede traer las propiedades como undefined; solo se actualizan las enviadas
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(changes).length > 0) {
      await this.usersRepository.update(id, changes);
    }
    const user = await this.usersRepository.findOneByOrFail({ id });
    return {
      dailyCalories: user.dailyCalories,
      dailyProtein: user.dailyProtein,
      dailyCarbs: user.dailyCarbs,
      dailyFat: user.dailyFat,
    };
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find({
      order: { createdAt: 'ASC', email: 'ASC' },
    });
    return users.map(toUserResponse);
  }

  async changeRole(
    adminId: string,
    id: string,
    role: Role,
  ): Promise<UserResponseDto> {
    this.assertNotSelf(adminId, id, 'No puedes cambiar tu propio rol');
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (user.role !== role) {
      await this.usersRepository.update(id, { role });
    }
    return toUserResponse({ ...user, role });
  }

  async findPage({
    limit = 10,
    skip = 0,
  }: PaginationInput): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find({
      order: { createdAt: 'ASC', email: 'ASC' },
      take: limit,
      skip,
    });
    return users.map(toUserResponse);
  }

  async createByAdmin(input: CreateUserInput): Promise<UserResponseDto> {
    const password = await hashPassword(input.password);
    const user = await conflictOnUniqueViolation(
      () =>
        this.create({
          email: input.email,
          password,
          role: input.role ?? Role.USER,
        }),
      EMAIL_TAKEN,
    );
    this.logger.log(`Usuario creado: ${user.id}`);
    return this.findPublicById(user.id);
  }

  async updateByAdmin(
    adminId: string,
    input: UpdateUserInput,
  ): Promise<UserResponseDto> {
    const { id, email, password, role } = input;
    const current = await this.findPublicById(id);
    if (role && role !== current.role)
      this.assertNotSelf(adminId, id, 'No puedes cambiar tu propio rol');

    const changes: Partial<User> = {};
    if (email) changes.email = email;
    if (role) changes.role = role;
    if (password) changes.password = await hashPassword(password);

    if (Object.keys(changes).length > 0) {
      await conflictOnUniqueViolation(
        () => this.usersRepository.update(id, changes),
        EMAIL_TAKEN,
      );
    }
    return this.findPublicById(id);
  }

  // Los planes y la nevera del usuario se borran en cascada
  async remove(adminId: string, id: string): Promise<void> {
    this.assertNotSelf(adminId, id, 'No puedes eliminar tu propia cuenta');
    const { affected } = await this.usersRepository.delete(id);
    if (!affected) throw new NotFoundException('Usuario no encontrado');
    this.logger.log(`Usuario eliminado: ${id}`);
  }

  // Impide que el sistema se quede sin superadministradores
  private assertNotSelf(adminId: string, id: string, message: string): void {
    if (adminId === id) throw new BadRequestException(message);
  }

  async findPublicById(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return toUserResponse(user);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ email });
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  create(
    data: Pick<User, 'email' | 'password'> & { role?: Role },
  ): Promise<User> {
    return this.usersRepository.save(this.usersRepository.create(data));
  }
}

// Arma la respuesta campo por campo para no exponer password, twoFASecret ni las metas
export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    twoFAEnabled: user.twoFAEnabled,
    createdAt: user.createdAt,
  };
}
