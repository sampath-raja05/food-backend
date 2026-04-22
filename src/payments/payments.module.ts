import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UsersModule } from '../users/users.module';
import { PaymentsResolver } from './payments.resolver';
import { PaymentsService } from './payments.service';

@Module({
  imports: [AuthModule, UsersModule],
  providers: [PaymentsResolver, PaymentsService, GqlAuthGuard, RolesGuard],
  exports: [PaymentsService],
})
export class PaymentsModule {}
