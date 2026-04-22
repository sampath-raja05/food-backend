import {
  PrismaClient,
} from '@prisma/client';
import {
  Country,
  PaymentMethodType,
  Role,
} from '../src/common/enums/access-control.enums';

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.paymentMethod.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();

  const [indiaAdmin, usaManager, indiaMember] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Aarav Admin',
        role: Role.ADMIN,
        country: Country.INDIA,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Mason Manager',
        role: Role.MANAGER,
        country: Country.USA,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Ishita Member',
        role: Role.MEMBER,
        country: Country.INDIA,
      },
    }),
  ]);

  const [indiaRestaurant, usaRestaurant] = await Promise.all([
    prisma.restaurant.create({
      data: {
        name: 'Spice Route Kitchen',
        country: Country.INDIA,
      },
    }),
    prisma.restaurant.create({
      data: {
        name: 'Liberty Burger House',
        country: Country.USA,
      },
    }),
  ]);

  await prisma.menu.createMany({
    data: [
      {
        name: 'Paneer Tikka Bowl',
        price: 249,
        restaurantId: indiaRestaurant.id,
      },
      {
        name: 'Masala Dosa',
        price: 149,
        restaurantId: indiaRestaurant.id,
      },
      {
        name: 'Classic Cheeseburger',
        price: 12.99,
        restaurantId: usaRestaurant.id,
      },
      {
        name: 'Loaded Fries',
        price: 6.5,
        restaurantId: usaRestaurant.id,
      },
    ],
  });

  await prisma.paymentMethod.create({
    data: {
      userId: indiaAdmin.id,
      type: PaymentMethodType.UPI,
      provider: 'Acme Payments',
      last4: '1234',
    },
  });

  console.log('Seed completed successfully.');
  console.table([
    { label: 'Admin (India)', id: indiaAdmin.id },
    { label: 'Manager (USA)', id: usaManager.id },
    { label: 'Member (India)', id: indiaMember.id },
  ]);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
