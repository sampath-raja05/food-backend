import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { MenuModel } from './models/menu.model';
import { MenuService } from './menu.service';

@Resolver(() => MenuModel)
@UseGuards(GqlAuthGuard, RolesGuard)
export class MenuResolver {
  constructor(private readonly menuService: MenuService) {}

  @Query(() => [MenuModel], {
    name: 'getMenus',
    description: 'Return menus limited to the authenticated user country.',
  })
  getMenus(
    @CurrentUser() user: AuthenticatedUser,
    @Args('restaurantId', { nullable: true, type: () => String })
    restaurantId?: string,
  ): Promise<MenuModel[]> {
    return this.menuService.getMenusForUser(user, restaurantId);
  }
}
