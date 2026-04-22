import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';
import { Role } from '../common/enums/access-control.enums';
import { Country } from '../common/enums/access-control.enums';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User ${id} was not found.`);
    }

    return user;
  }

  async findByIdWithinCountryOrThrow(id: string, country: Country): Promise<User> {
    const user = await this.findByIdOrThrow(id);

    if (user.country !== country) {
      throw new NotFoundException(`User ${id} was not found in ${country}.`);
    }

    return user;
  }

  async findDevelopmentDefaultUser(): Promise<User | null> {
    const adminUser = await this.prisma.user.findFirst({
      where: { role: Role.ADMIN },
      orderBy: { createdAt: 'asc' },
    });

    if (adminUser) {
      return adminUser;
    }

    return this.prisma.user.findFirst({
      orderBy: { createdAt: 'asc' },
    });
  }
}
