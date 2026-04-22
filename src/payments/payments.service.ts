import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PaymentMethod } from '@prisma/client';
import { toPaymentMethodModel } from '../common/mappers/domain.mappers';
import { AuthenticatedUser } from '../common/types/authenticated-user.type';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { AddPaymentMethodInput } from './dto/add-payment-method.input';
import { PaymentMethodModel } from './models/payment-method.model';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
  ) {}

  async addOrUpdatePaymentMethod(
    currentUser: AuthenticatedUser,
    input: AddPaymentMethodInput,
  ): Promise<PaymentMethodModel> {
    if (input.paymentMethodId) {
      const paymentMethod = await this.prisma.paymentMethod.findUnique({
        where: { id: input.paymentMethodId },
        include: {
          user: true,
        },
      });

      if (!paymentMethod) {
        throw new NotFoundException(
          `Payment method ${input.paymentMethodId} was not found.`,
        );
      }

      if (paymentMethod.user.country !== currentUser.country) {
        throw new ForbiddenException(
          `Payment method ${input.paymentMethodId} is outside your assigned country.`,
        );
      }

      const targetUser = await this.usersService.findByIdWithinCountryOrThrow(
        input.userId ?? paymentMethod.userId,
        currentUser.country,
      );

      const updatedPaymentMethod = await this.prisma.paymentMethod.update({
        where: { id: input.paymentMethodId },
        data: {
          userId: targetUser.id,
          type: input.type,
          provider: input.provider ?? paymentMethod.provider,
          last4: input.last4 ?? paymentMethod.last4,
        },
      });

      return toPaymentMethodModel(updatedPaymentMethod);
    }

    const targetUser = await this.usersService.findByIdWithinCountryOrThrow(
      input.userId ?? currentUser.id,
      currentUser.country,
    );

    const paymentMethod = await this.prisma.paymentMethod.create({
      data: {
        userId: targetUser.id,
        type: input.type,
        provider: input.provider,
        last4: input.last4,
      },
    });

    return toPaymentMethodModel(paymentMethod);
  }

  async validatePaymentMethodForOrder(
    paymentMethodId: string,
    currentUser: AuthenticatedUser,
    orderUserId: string,
  ): Promise<PaymentMethod> {
    const paymentMethod = await this.prisma.paymentMethod.findUnique({
      where: { id: paymentMethodId },
      include: {
        user: true,
      },
    });

    if (!paymentMethod) {
      throw new NotFoundException(`Payment method ${paymentMethodId} was not found.`);
    }

    if (paymentMethod.user.country !== currentUser.country) {
      throw new ForbiddenException(
        `Payment method ${paymentMethodId} is outside your assigned country.`,
      );
    }

    if (![orderUserId, currentUser.id].includes(paymentMethod.userId)) {
      throw new ForbiddenException(
        `Payment method ${paymentMethodId} cannot be used for this order.`,
      );
    }

    return paymentMethod;
  }
}
