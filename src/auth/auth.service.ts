import { Injectable, UnauthorizedException } from '@nestjs/common';
import { toAuthenticatedUser } from '../common/mappers/domain.mappers';
import { UsersService } from '../users/users.service';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async authenticate(
    headers: Record<string, string | string[] | undefined>,
  ): Promise<AuthenticatedUser> {
    const userId =
      this.readHeader(headers['x-user-id']) ??
      this.readBearerToken(headers.authorization) ??
      (await this.readDevelopmentFallbackUserId());

    if (!userId) {
      throw new UnauthorizedException(
        'Authentication required. Send x-user-id or a Bearer token with the user id.',
      );
    }

    try {
      const user = await this.usersService.findByIdOrThrow(userId);
      return toAuthenticatedUser(user);
    } catch {
      throw new UnauthorizedException('Invalid user identity.');
    }
  }

  private readHeader(value?: string | string[]): string | undefined {
    if (Array.isArray(value)) {
      return this.readHeader(value[0]);
    }

    const normalizedValue = value?.trim();
    return normalizedValue ? normalizedValue : undefined;
  }

  private readBearerToken(value?: string | string[]): string | undefined {
    const token = this.readHeader(value);

    if (!token) {
      return undefined;
    }

    const match = token.match(/^bearer\s+(.+)$/i);
    const credential = match?.[1]?.trim();

    if (!credential) {
      return undefined;
    }

    return credential;
  }

  private async readDevelopmentFallbackUserId(): Promise<string | undefined> {
    if (process.env.NODE_ENV === 'production') {
      return undefined;
    }

    const configuredUserId = process.env.DEV_DEFAULT_USER_ID?.trim();

    if (configuredUserId) {
      return configuredUserId;
    }

    const defaultUser = await this.usersService.findDevelopmentDefaultUser();
    return defaultUser?.id;
  }
}
