import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UsersService } from '../users/users.service.js';
import { UserType } from '../users/types/user.type.js';
import { AuthService } from './auth.service.js';
import { Auth } from './decorators/auth.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { LoginInput } from './dto/login.input.js';
import { SignupInput } from './dto/signup.input.js';
import { VerifyTwoFactorInput } from './dto/verify-two-factor.input.js';
import type { AuthenticatedUser } from './interfaces/jwt-payload.interface.js';
import { TwoFactorService } from './two-factor.service.js';
import { AuthResponse } from './types/auth-response.type.js';
import { TwoFactorSetup } from './types/two-factor-setup.type.js';

@Resolver()
export class AuthResolver {
  constructor(
    private readonly authService: AuthService,
    private readonly twoFactorService: TwoFactorService,
    private readonly usersService: UsersService,
  ) {}

  @Mutation(() => UserType, { name: 'signup' })
  signup(@Args('signupInput') input: SignupInput): Promise<UserType> {
    return this.authService
      .register(input)
      .then(({ id }) => this.usersService.findPublicById(id));
  }

  @Mutation(() => AuthResponse, { name: 'login' })
  login(@Args('loginInput') input: LoginInput): Promise<AuthResponse> {
    return this.authService.login(input);
  }

  @Query(() => UserType, { name: 'me' })
  @Auth()
  me(@CurrentUser() user: AuthenticatedUser): Promise<UserType> {
    return this.usersService.findPublicById(user.id);
  }

  @Mutation(() => TwoFactorSetup, { name: 'enableTwoFactor' })
  @Auth()
  enableTwoFactor(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<TwoFactorSetup> {
    return this.twoFactorService.enable(user.id);
  }

  @Mutation(() => Boolean, { name: 'verifyTwoFactor' })
  @Auth()
  async verifyTwoFactor(
    @CurrentUser() user: AuthenticatedUser,
    @Args('verifyTwoFactorInput') input: VerifyTwoFactorInput,
  ): Promise<boolean> {
    await this.twoFactorService.verifyAndActivate(user.id, input.code);
    return true;
  }

  @Mutation(() => Boolean, { name: 'logout' })
  @Auth()
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<boolean> {
    await this.authService.logout(user);
    return true;
  }
}
