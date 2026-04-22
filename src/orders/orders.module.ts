import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PaymentsModule } from '../payments/payments.module';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { OrdersResolver } from './orders.resolver';
import { OrdersService } from './orders.service';

@Module({
  imports: [AuthModule, RestaurantsModule, PaymentsModule],
  providers: [OrdersResolver, OrdersService, GqlAuthGuard, RolesGuard],
  exports: [OrdersService],
})
export class OrdersModule {}
