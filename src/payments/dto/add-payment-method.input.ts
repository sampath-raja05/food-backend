import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { PaymentMethodType } from '../../common/enums/access-control.enums';

@InputType()
export class AddPaymentMethodInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  paymentMethodId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  userId?: string;

  @Field(() => PaymentMethodType)
  @IsEnum(PaymentMethodType)
  type: PaymentMethodType;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  provider?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @Length(4, 4)
  last4?: string;
}
