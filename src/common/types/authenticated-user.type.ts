import { User } from '@prisma/client';
import { Country, Role } from '../enums/access-control.enums';

export type AuthenticatedUser = Omit<User, 'role' | 'country'> & {
  role: Role;
  country: Country;
};
