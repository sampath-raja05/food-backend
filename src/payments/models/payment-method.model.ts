import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { PaymentMethodType } from '../../common/enums/access-control.enums';

@ObjectType('PaymentMethod')
export class PaymentMethodModel {
  @Field(() => ID)
  id: string;

  @Field()
  userId: string;

  @Field(() => PaymentMethodType)
  type: PaymentMethodType;

  @Field(() => String, { nullable: true })
  provider?: string | null;

  @Field(() => String, { nullable: true })
  last4?: string | null;

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt: Date;
}
