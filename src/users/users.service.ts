import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { conflictOnUniqueViolation } from '../common/database/pg-errors.js';
import { hashPassword } from '../common/security/password.js';
import { CreateUserInput } from './dto/create-user.input.js';
import { UpdateUserInput } from './dto/update-user.input.js';
import { MacrosType } from './types/macros.type.js';
import { UpdateMacrosInput } from './dto/update-macros.input.js';
import { UserType } from './types/user.type.js';
import { User } from './entities/user.entity.js';
import { ValidRoles } from './enums/valid-roles.enum.js';
import { BaseService } from '../common/errors/base.service.js';
import { HandleErrors } from '../common/errors/handle-errors.decorator.js';

const EMAIL_TAKEN = 'El email ya está registrado';

@Injectable()
export class UsersService extends BaseService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) {
    super();
  }

  // Incluye password (que por defecto no se selecciona) para poder verificar el login
  @HandleErrors()
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect(['user.password', 'user.twoFASecret'])
      .where('user.email = :email', { email })
      .getOne();
  }

  // Incluye twoFASecret (que por defecto no se selecciona)
  @HandleErrors()
  findByIdWithTwoFASecret(id: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.twoFASecret')
      .where('user.id = :id', { id })
      .getOne();
  }

  @HandleErrors()
  async saveTwoFASecret(id: string, secret: string): Promise<void> {
    await this.usersRepository.update(id, { twoFASecret: secret });
  }

  @HandleErrors()
  async activateTwoFA(id: string): Promise<void> {
    await this.usersRepository.update(id, { twoFAEnabled: true });
  }

  // Actualiza solo las metas enviadas y devuelve las cuatro metas resultantes
  @HandleErrors()
  async updateMacros(id: string, dto: UpdateMacrosInput): Promise<MacrosType> {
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

  @HandleErrors()
  async changeRole(
    adminId: string,
    id: string,
    role: ValidRoles,
  ): Promise<UserType> {
    this.assertNotSelf(adminId, id, 'No puedes cambiar tu propio rol');
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (user.role !== role) {
      await this.usersRepository.update(id, { role });
    }
    return toUserResponse({ ...user, role });
  }

  @HandleErrors()
  async findPage({
    limit = 10,
    skip = 0,
  }: PaginationInput): Promise<UserType[]> {
    const users = await this.usersRepository.find({
      order: { createdAt: 'ASC', email: 'ASC' },
      take: limit,
      skip,
    });
    return users.map(toUserResponse);
  }

  @HandleErrors()
  async createByAdmin(input: CreateUserInput): Promise<UserType> {
    const password = await hashPassword(input.password);
    const user = await conflictOnUniqueViolation(
      () =>
        this.create({
          email: input.email,
          password,
          role: input.role ?? ValidRoles.USER,
        }),
      EMAIL_TAKEN,
    );
    this.logger.log(`Usuario creado: ${user.id}`);
    return this.findPublicById(user.id);
  }

  @HandleErrors()
  async updateByAdmin(
    adminId: string,
    input: UpdateUserInput,
  ): Promise<UserType> {
    const { id, email, password, role, isActive } = input;
    const current = await this.findPublicById(id);
    if (role && role !== current.role)
      this.assertNotSelf(adminId, id, 'No puedes cambiar tu propio rol');

    if (isActive === false)
      this.assertNotSelf(adminId, id, 'No puedes desactivar tu propia cuenta');

    const changes: Partial<User> = {};
    if (typeof isActive === 'boolean') changes.isActive = isActive;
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
  @HandleErrors()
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

  @HandleErrors()
  async findPublicById(id: string): Promise<UserType> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return toUserResponse(user);
  }

  @HandleErrors()
  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ email });
  }

  @HandleErrors()
  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  @HandleErrors()
  create(
    data: Pick<User, 'email' | 'password'> & { role?: ValidRoles },
  ): Promise<User> {
    return this.usersRepository.save(this.usersRepository.create(data));
  }
}

// Arma la respuesta campo por campo para no exponer password, twoFASecret ni las metas
export function toUserResponse(user: User): UserType {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    twoFAEnabled: user.twoFAEnabled,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}
