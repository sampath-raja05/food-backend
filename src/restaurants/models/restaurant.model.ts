import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { Country } from '../../common/enums/access-control.enums';

@ObjectType('Restaurant')
export class RestaurantModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => Country)
  country: Country;

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt: Date;
}
