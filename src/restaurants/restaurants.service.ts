import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Restaurant } from '@prisma/client';
import { toRestaurantModel } from '../common/mappers/domain.mappers';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantModel } from './models/restaurant.model';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  async getRestaurantsForUser(user: AuthenticatedUser): Promise<RestaurantModel[]> {
    const restaurants = await this.prisma.restaurant.findMany({
      where: {
        country: user.country,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return restaurants.map(toRestaurantModel);
  }

  async findAccessibleRestaurantOrThrow(
    restaurantId: string,
    user: AuthenticatedUser,
  ): Promise<Restaurant> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${restaurantId} was not found.`);
    }

    if (restaurant.country !== user.country) {
      throw new ForbiddenException(
        `Restaurant ${restaurantId} is outside your assigned country.`,
      );
    }

    return restaurant;
  }
}
