import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { MenuModel } from '../../menu/models/menu.model';

@ObjectType('OrderItem')
export class OrderItemModel {
  @Field(() => ID)
  id: string;

  @Field(() => Int)
  quantity: number;

  @Field(() => Float)
  unitPrice: number;

  @Field(() => MenuModel)
  menu: MenuModel;
}
