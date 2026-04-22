import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/access-control.enums';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { CancelOrderInput } from './dto/cancel-order.input';
import { CheckoutOrderInput } from './dto/checkout-order.input';
import { CreateOrderInput } from './dto/create-order.input';
import { OrderModel } from './models/order.model';
import { OrdersService } from './orders.service';

@Resolver(() => OrderModel)
@UseGuards(GqlAuthGuard, RolesGuard)
export class OrdersResolver {
  constructor(private readonly ordersService: OrdersService) {}

  @Mutation(() => OrderModel, {
    name: 'createOrder',
    description: 'Create a new order scoped to the authenticated user country.',
  })
  createOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Args('input') input: CreateOrderInput,
  ): Promise<OrderModel> {
    return this.ordersService.createOrder(user, input);
  }

  @Mutation(() => OrderModel, {
    name: 'checkoutOrder',
    description: 'Pay for an order. Restricted to ADMIN and MANAGER users.',
  })
  @Roles(Role.ADMIN, Role.MANAGER)
  checkoutOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Args('input') input: CheckoutOrderInput,
  ): Promise<OrderModel> {
    return this.ordersService.checkoutOrder(user, input);
  }

  @Mutation(() => OrderModel, {
    name: 'cancelOrder',
    description: 'Cancel a created order. Restricted to ADMIN and MANAGER users.',
  })
  @Roles(Role.ADMIN, Role.MANAGER)
  cancelOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Args('input') input: CancelOrderInput,
  ): Promise<OrderModel> {
    return this.ordersService.cancelOrder(user, input.orderId);
  }
}
