import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class CancelOrderInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  orderId: string;
}
