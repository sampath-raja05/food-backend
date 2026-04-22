import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { MenuResolver } from './menu.resolver';
import { MenuService } from './menu.service';

@Module({
  imports: [AuthModule, RestaurantsModule],
  providers: [MenuResolver, MenuService, GqlAuthGuard, RolesGuard],
  exports: [MenuService],
})
export class MenuModule {}
