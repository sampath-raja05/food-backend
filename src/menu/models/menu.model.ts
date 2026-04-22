import { Field, Float, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { RestaurantModel } from '../../restaurants/models/restaurant.model';

@ObjectType('Menu')
export class MenuModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => Float)
  price: number;

  @Field()
  restaurantId: string;

  @Field(() => RestaurantModel)
  restaurant: RestaurantModel;

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt: Date;
}
