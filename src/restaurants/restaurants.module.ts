import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RestaurantsResolver } from './restaurants.resolver';
import { RestaurantsService } from './restaurants.service';

@Module({
  imports: [AuthModule],
  providers: [RestaurantsResolver, RestaurantsService, GqlAuthGuard, RolesGuard],
  exports: [RestaurantsService],
})
export class RestaurantsModule {}
