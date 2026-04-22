import { UseGuards } from '@nestjs/common';
import { Mutation, Args, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/access-control.enums';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { AddPaymentMethodInput } from './dto/add-payment-method.input';
import { PaymentMethodModel } from './models/payment-method.model';
import { PaymentsService } from './payments.service';

@Resolver(() => PaymentMethodModel)
@UseGuards(GqlAuthGuard, RolesGuard)
export class PaymentsResolver {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Mutation(() => PaymentMethodModel, {
    name: 'addPaymentMethod',
    description:
      'Create or update a payment method. Restricted to ADMIN users only.',
  })
  @Roles(Role.ADMIN)
  addPaymentMethod(
    @CurrentUser() user: AuthenticatedUser,
    @Args('input') input: AddPaymentMethodInput,
  ): Promise<PaymentMethodModel> {
    return this.paymentsService.addOrUpdatePaymentMethod(user, input);
  }
}
