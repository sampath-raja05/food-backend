import { Field, Float, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { OrderStatus } from '../../common/enums/access-control.enums';
import { RestaurantModel } from '../../restaurants/models/restaurant.model';
import { UserModel } from '../../users/models/user.model';
import { OrderItemModel } from './order-item.model';

@ObjectType('Order')
export class OrderModel {
  @Field(() => ID)
  id: string;

  @Field()
  userId: string;

  @Field()
  restaurantId: string;

  @Field(() => OrderStatus)
  status: OrderStatus;

  @Field(() => Float)
  total: number;

  @Field(() => UserModel)
  user: UserModel;

  @Field(() => RestaurantModel)
  restaurant: RestaurantModel;

  @Field(() => [OrderItemModel])
  items: OrderItemModel[];

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt: Date;
}
