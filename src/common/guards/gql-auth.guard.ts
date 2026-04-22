import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthService } from '../../auth/auth.service';
import { AuthenticatedUser } from '../types/authenticated-user.type';

type GraphqlRequest = {
  headers?: Record<string, string | string[] | undefined>;
  user?: AuthenticatedUser;
};

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gqlContext = GqlExecutionContext.create(context);
    const request = gqlContext.getContext<{ req?: GraphqlRequest }>().req;

    if (!request) {
      throw new UnauthorizedException('Request context is not available.');
    }

    request.user = await this.authService.authenticate(request.headers ?? {});
    return true;
  }
}
