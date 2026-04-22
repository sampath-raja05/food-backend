import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { RestaurantModel } from './models/restaurant.model';
import { RestaurantsService } from './restaurants.service';

@Resolver(() => RestaurantModel)
@UseGuards(GqlAuthGuard, RolesGuard)
export class RestaurantsResolver {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Query(() => [RestaurantModel], {
    name: 'getRestaurants',
    description: 'Return restaurants visible within the authenticated user country.',
  })
  getRestaurants(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RestaurantModel[]> {
    return this.restaurantsService.getRestaurantsForUser(user);
  }
}
