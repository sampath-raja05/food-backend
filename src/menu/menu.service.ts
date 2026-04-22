import { BadRequestException, Injectable } from '@nestjs/common';
import { toMenuModel } from '../common/mappers/domain.mappers';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { MenuModel } from './models/menu.model';

@Injectable()
export class MenuService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  async getMenusForUser(
    user: AuthenticatedUser,
    restaurantId?: string,
  ): Promise<MenuModel[]> {
    const normalizedRestaurantId = restaurantId?.trim();

    if (restaurantId !== undefined && !normalizedRestaurantId) {
      throw new BadRequestException('restaurantId cannot be empty.');
    }

    if (normalizedRestaurantId) {
      await this.restaurantsService.findAccessibleRestaurantOrThrow(
        normalizedRestaurantId,
        user,
      );
    }

    const menus = await this.prisma.menu.findMany({
      where: {
        ...(normalizedRestaurantId
          ? { restaurantId: normalizedRestaurantId }
          : {}),
        restaurant: {
          country: user.country,
        },
      },
      include: {
        restaurant: true,
      },
      orderBy: [{ restaurant: { name: 'asc' } }, { name: 'asc' }],
    });

    return menus.map(toMenuModel);
  }
}
