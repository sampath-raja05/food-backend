import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Order, Prisma } from '@prisma/client';
import { OrderStatus } from '../common/enums/access-control.enums';
import { toOrderModel } from '../common/mappers/domain.mappers';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { CheckoutOrderInput } from './dto/checkout-order.input';
import { CreateOrderInput } from './dto/create-order.input';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { PaymentsService } from '../payments/payments.service';
import { OrderModel } from './models/order.model';

const orderInclude = Prisma.validator<Prisma.OrderInclude>()({
  user: true,
  restaurant: true,
  items: {
    include: {
      menu: {
        include: {
          restaurant: true,
        },
      },
    },
  },
});

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly restaurantsService: RestaurantsService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async createOrder(
    user: AuthenticatedUser,
    input: CreateOrderInput,
  ): Promise<OrderModel> {
    const restaurant = await this.restaurantsService.findAccessibleRestaurantOrThrow(
      input.restaurantId,
      user,
    );

    const normalizedItems = this.normalizeItems(input.items);
    const menuIds = normalizedItems.map((item) => item.menuId);

    const menus = await this.prisma.menu.findMany({
      where: {
        id: { in: menuIds },
        restaurantId: restaurant.id,
        restaurant: {
          country: user.country,
        },
      },
    });

    if (menus.length !== menuIds.length) {
      throw new ForbiddenException(
        'One or more requested menu items are not available in your country or restaurant.',
      );
    }

    const menuLookup = new Map(menus.map((menu) => [menu.id, menu]));

    const orderItems = normalizedItems.map((item) => {
      const menu = menuLookup.get(item.menuId);

      if (!menu) {
        throw new NotFoundException(`Menu ${item.menuId} was not found.`);
      }

      return {
        menuId: menu.id,
        quantity: item.quantity,
        unitPrice: menu.price,
      };
    });

    const total = this.roundCurrency(
      orderItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    );

    const order = await this.prisma.order.create({
      data: {
        userId: user.id,
        restaurantId: restaurant.id,
        total,
        items: {
          create: orderItems,
        },
      },
      include: orderInclude,
    });

    return toOrderModel(order);
  }

  async checkoutOrder(
    user: AuthenticatedUser,
    input: CheckoutOrderInput,
  ): Promise<OrderModel> {
    const order = await this.findAccessibleOrderOrThrow(input.orderId, user);
    this.ensureOrderCanBeCheckedOut(order);

    if (input.paymentMethodId) {
      await this.paymentsService.validatePaymentMethodForOrder(
        input.paymentMethodId,
        user,
        order.userId,
      );
    }

    await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.PAID,
      },
    });

    return toOrderModel(await this.findAccessibleOrderOrThrow(order.id, user));
  }

  async cancelOrder(
    user: AuthenticatedUser,
    orderId: string,
  ): Promise<OrderModel> {
    const order = await this.findAccessibleOrderOrThrow(orderId, user);
    this.ensureOrderCanBeCancelled(order);

    await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.CANCELLED,
      },
    });

    return toOrderModel(await this.findAccessibleOrderOrThrow(order.id, user));
  }

  async findAccessibleOrderOrThrow(
    orderId: string,
    user: AuthenticatedUser,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: orderInclude,
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} was not found.`);
    }

    if (order.restaurant.country !== user.country) {
      throw new ForbiddenException(
        `Order ${orderId} is outside your assigned country.`,
      );
    }

    return order;
  }
  private normalizeItems(items: CreateOrderInput['items']) {
    const quantities = new Map<string, number>();

    for (const item of items) {
      quantities.set(item.menuId, (quantities.get(item.menuId) ?? 0) + item.quantity);
    }

    return Array.from(quantities.entries()).map(([menuId, quantity]) => ({
      menuId,
      quantity,
    }));
  }

  private ensureOrderCanBeCheckedOut(order: Order) {
    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException(`Order ${order.id} has already been paid.`);
    }

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException(
        `Cancelled order ${order.id} cannot be checked out.`,
      );
    }
  }

  private ensureOrderCanBeCancelled(order: Order) {
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException(`Order ${order.id} is already cancelled.`);
    }

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException(
        `Paid order ${order.id} cannot be cancelled from this endpoint.`,
      );
    }
  }

  private roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
