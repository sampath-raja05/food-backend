import { registerEnumType } from '@nestjs/graphql';
import {
  Country,
  OrderStatus,
  PaymentMethodType,
  Role,
} from '../enums/access-control.enums';

registerEnumType(Role, {
  name: 'Role',
});

registerEnumType(Country, {
  name: 'Country',
});

registerEnumType(OrderStatus, {
  name: 'OrderStatus',
});

registerEnumType(PaymentMethodType, {
  name: 'PaymentMethodType',
});
