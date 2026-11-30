import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface.js';
import { PaginationInput } from '../common/dto/pagination.input.js';
import { CreateUserInput } from './dto/create-user.input.js';
import { UpdateMacrosInput } from './dto/update-macros.input.js';
import { UpdateUserInput } from './dto/update-user.input.js';
import { ValidRoles } from './enums/valid-roles.enum.js';
import { MacrosType } from './types/macros.type.js';
import { UserType } from './types/user.type.js';
import { UsersService } from './users.service.js';

@Resolver(() => UserType)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [UserType], { name: 'users' })
  @Auth()
  users(
    @Args('paginationInput', { nullable: true }) pagination?: PaginationInput,
  ): Promise<UserType[]> {
    return this.usersService.findPage(pagination ?? {});
  }

  @Query(() => UserType, { name: 'user' })
  @Auth()
  user(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<UserType> {
    return this.usersService.findPublicById(id);
  }

  @Mutation(() => UserType, { name: 'createUser' })
  @Auth(ValidRoles.SUPERADMIN)
  createUser(
    @Args('createUserInput') input: CreateUserInput,
  ): Promise<UserType> {
    return this.usersService.createByAdmin(input);
  }

  @Mutation(() => UserType, { name: 'updateUser' })
  @Auth(ValidRoles.SUPERADMIN)
  updateUser(
    @CurrentUser() admin: AuthenticatedUser,
    @Args('updateUserInput') input: UpdateUserInput,
  ): Promise<UserType> {
    return this.usersService.updateByAdmin(admin.id, input);
  }

  @Mutation(() => UserType, { name: 'updateUserRole' })
  @Auth(ValidRoles.SUPERADMIN)
  updateUserRole(
    @CurrentUser() admin: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('role', { type: () => ValidRoles }) role: ValidRoles,
  ): Promise<UserType> {
    return this.usersService.changeRole(admin.id, id, role);
  }

  @Mutation(() => Boolean, { name: 'removeUser' })
  @Auth(ValidRoles.SUPERADMIN)
  async removeUser(
    @CurrentUser() admin: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<boolean> {
    await this.usersService.remove(admin.id, id);
    return true;
  }

  @Mutation(() => MacrosType, { name: 'updateMyMacros' })
  @Auth()
  updateMyMacros(
    @CurrentUser() user: AuthenticatedUser,
    @Args('updateMacrosInput') input: UpdateMacrosInput,
  ): Promise<MacrosType> {
    return this.usersService.updateMacros(user.id, input);
  }
}
