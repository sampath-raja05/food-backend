import { InternalServerErrorException } from '@nestjs/common';
import {
  Menu,
  Order,
  OrderItem,
  PaymentMethod,
  Restaurant,
  User,
} from '@prisma/client';
import { MenuModel } from '../../menu/models/menu.model';
import { OrderItemModel } from '../../orders/models/order-item.model';
import { OrderModel } from '../../orders/models/order.model';
import { PaymentMethodModel } from '../../payments/models/payment-method.model';
import { RestaurantModel } from '../../restaurants/models/restaurant.model';
import { UserModel } from '../../users/models/user.model';
import {
  Country,
  OrderStatus,
  PaymentMethodType,
  Role,
} from '../enums/access-control.enums';
import { AuthenticatedUser } from '../types/authenticated-user.type';

type MenuWithRestaurant = Menu & { restaurant: Restaurant };
type OrderItemWithMenu = OrderItem & { menu: MenuWithRestaurant };
type OrderWithRelations = Order & {
  user: User;
  restaurant: Restaurant;
  items: OrderItemWithMenu[];
};

function parseEnumValue<T extends Record<string, string>>(
  enumObject: T,
  value: string,
  label: string,
): T[keyof T] {
  if (Object.values(enumObject).includes(value)) {
    return value as T[keyof T];
  }

  throw new InternalServerErrorException(
    `Unexpected ${label} value "${value}" found in the database.`,
  );
}

export function toAuthenticatedUser(user: User): AuthenticatedUser {
  return {
    ...user,
    role: parseEnumValue(Role, user.role, 'role'),
    country: parseEnumValue(Country, user.country, 'country'),
  };
}

export function toUserModel(user: User): UserModel {
  return {
    ...user,
    role: parseEnumValue(Role, user.role, 'role'),
    country: parseEnumValue(Country, user.country, 'country'),
  };
}

export function toRestaurantModel(restaurant: Restaurant): RestaurantModel {
  return {
    ...restaurant,
    country: parseEnumValue(Country, restaurant.country, 'country'),
  };
}

export function toMenuModel(menu: MenuWithRestaurant): MenuModel {
  return {
    ...menu,
    restaurant: toRestaurantModel(menu.restaurant),
  };
}

export function toPaymentMethodModel(
  paymentMethod: PaymentMethod,
): PaymentMethodModel {
  return {
    ...paymentMethod,
    type: parseEnumValue(
      PaymentMethodType,
      paymentMethod.type,
      'payment method type',
    ),
  };
}

export function toOrderItemModel(item: OrderItemWithMenu): OrderItemModel {
  return {
    ...item,
    menu: toMenuModel(item.menu),
  };
}

export function toOrderModel(order: OrderWithRelations): OrderModel {
  return {
    ...order,
    status: parseEnumValue(OrderStatus, order.status, 'order status'),
    user: toUserModel(order.user),
    restaurant: toRestaurantModel(order.restaurant),
    items: order.items.map(toOrderItemModel),
  };
}
