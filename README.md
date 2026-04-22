# Food Ordering Backend

Production-ready NestJS backend for a role-based food ordering application with:

- NestJS + TypeScript
- GraphQL (Apollo)
- Prisma ORM
- SQLite for local development
- RBAC + ReBAC enforcement

The backend supports three roles:

- `ADMIN`
- `MANAGER`
- `MEMBER`

It also enforces relationship-based access control by country:

- `INDIA`
- `USA`

Users can only access restaurants, menus, and orders that belong to their assigned country.

## 1. Project Setup

### Install dependencies

```bash
npm install
```

### Generate Prisma client

```bash
npx prisma generate
```

### Run database migration

```bash
npx prisma migrate dev
```

If Prisma reports a schema-engine error on this Windows environment, use the checked-in SQL migration directly:

```bash
npx prisma db execute --file prisma/migrations/0001_init/migration.sql --schema prisma/schema.prisma
```

### Seed sample data

```bash
npx prisma db seed
```

The seed script creates:

- India Admin
- USA Manager
- India Member
- Restaurants and menu items for India and USA
- One starter payment method for the India Admin

The seed script prints the generated user IDs to the terminal. Use one of those IDs in the GraphQL request headers.

### Start the application

```bash
npm run start:dev
```

GraphQL endpoint:

```text
http://localhost:3000/graphql
```

## 2. Environment

Local development uses SQLite:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

Note:

- Prisma's SQLite connector does not support native enum declarations.
- The database stores role, country, order status, and payment method type as strings.
- The NestJS and GraphQL layers still expose and validate strict enums, so the API remains strongly typed.

To move to PostgreSQL for production:

1. Update `datasource db` in [prisma/schema.prisma](</c:/Users/ELCOT/Downloads/backend project/prisma/schema.prisma>).
2. Change `provider = "sqlite"` to `provider = "postgresql"`.
3. Set `DATABASE_URL` to your PostgreSQL connection string.
4. Run a new Prisma migration.

## 3. Architecture

Modules:

- `auth`
- `users`
- `restaurants`
- `menu`
- `orders`
- `payments`
- `common`
- `prisma`

Notable implementation details:

- `@Roles()` decorator powers RBAC metadata.
- `GqlAuthGuard` loads the current user from the request.
- `RolesGuard` blocks disallowed role actions.
- Country-based filtering is enforced in service methods, not just in resolvers.
- `OrderItem` is included as a supporting model so orders can contain multiple menu items and totals can be calculated dynamically.

## 4. Authentication

This project uses mock authentication for local development.

Pass either:

- `x-user-id: <seeded-user-id>`
- `Authorization: Bearer <seeded-user-id>`

Local development fallback:

- If no auth header is sent and `NODE_ENV` is not `production`, the API falls back to a development user.
- It uses `DEV_DEFAULT_USER_ID` when set.
- Otherwise it uses the first seeded `ADMIN` user.
- Explicit headers always override the fallback.

Example GraphQL headers:

```json
{
  "x-user-id": "paste-seeded-user-id-here"
}
```

## 5. RBAC Rules

| Action | ADMIN | MANAGER | MEMBER |
| --- | --- | --- | --- |
| View restaurants | Yes | Yes | Yes |
| View menus | Yes | Yes | Yes |
| Create order | Yes | Yes | Yes |
| Checkout order | Yes | Yes | No |
| Cancel order | Yes | Yes | No |
| Add or update payment method | Yes | No | No |

How it works:

- Resolver methods use `@Roles(...)` where role restrictions apply.
- `RolesGuard` reads metadata from the decorator and throws `ForbiddenException` when a role is not permitted.

## 6. Country Restriction (ReBAC)

Country access is enforced in services:

- `getRestaurants` only returns restaurants in the current user country.
- `getMenus` only returns menus whose restaurants belong to the current user country.
- `createOrder` validates that the restaurant and every menu item belong to the current user country.
- `checkoutOrder` and `cancelOrder` validate that the target order belongs to the current user country.
- `addPaymentMethod` only allows updates for users and payment methods within the current admin's country.

Examples:

- An India user cannot query USA restaurants or menus.
- A USA manager cannot checkout an India order.
- An India admin cannot manage payment methods for a USA user.

## 7. GraphQL Operations

### Query: getRestaurants

```graphql
query GetRestaurants {
  getRestaurants {
    id
    name
    country
  }
}
```

### Query: getMenus

```graphql
query GetMenus($restaurantId: String) {
  getMenus(restaurantId: $restaurantId) {
    id
    name
    price
    restaurantId
    restaurant {
      id
      name
      country
    }
  }
}
```

### Mutation: createOrder

```graphql
mutation CreateOrder($input: CreateOrderInput!) {
  createOrder(input: $input) {
    id
    status
    total
    restaurant {
      id
      name
    }
    items {
      id
      quantity
      unitPrice
      menu {
        id
        name
      }
    }
  }
}
```

Variables:

```json
{
  "input": {
    "restaurantId": "restaurant-id",
    "items": [
      { "menuId": "menu-id-1", "quantity": 2 },
      { "menuId": "menu-id-2", "quantity": 1 }
    ]
  }
}
```

### Mutation: checkoutOrder

Only `ADMIN` and `MANAGER`.

```graphql
mutation CheckoutOrder($input: CheckoutOrderInput!) {
  checkoutOrder(input: $input) {
    id
    status
    total
  }
}
```

Variables:

```json
{
  "input": {
    "orderId": "order-id"
  }
}
```

Optional payment method:

```json
{
  "input": {
    "orderId": "order-id",
    "paymentMethodId": "payment-method-id"
  }
}
```

### Mutation: cancelOrder

Only `ADMIN` and `MANAGER`.

```graphql
mutation CancelOrder($input: CancelOrderInput!) {
  cancelOrder(input: $input) {
    id
    status
    total
  }
}
```

Variables:

```json
{
  "input": {
    "orderId": "order-id"
  }
}
```

### Mutation: addPaymentMethod

Only `ADMIN`.

This mutation creates a payment method when `paymentMethodId` is omitted and updates one when `paymentMethodId` is provided.

```graphql
mutation AddPaymentMethod($input: AddPaymentMethodInput!) {
  addPaymentMethod(input: $input) {
    id
    userId
    type
    provider
    last4
  }
}
```

Create example:

```json
{
  "input": {
    "userId": "target-user-id",
    "type": "CARD",
    "provider": "Acme Payments",
    "last4": "4242"
  }
}
```

Update example:

```json
{
  "input": {
    "paymentMethodId": "payment-method-id",
    "type": "UPI",
    "provider": "Acme UPI",
    "last4": "1234"
  }
}
```

## 8. Business Logic Notes

- Order totals are calculated dynamically from menu price x quantity.
- Duplicate menu items in the same create request are merged before saving.
- Order status transitions:
  - `CREATED` -> `PAID`
  - `CREATED` -> `CANCELLED`
- `PAID` orders cannot be cancelled through this endpoint.
- `CANCELLED` orders cannot be checked out.

## 9. Important Files

- [src/app.module.ts](</c:/Users/ELCOT/Downloads/backend project/src/app.module.ts>)
- [src/common/decorators/roles.decorator.ts](</c:/Users/ELCOT/Downloads/backend project/src/common/decorators/roles.decorator.ts>)
- [src/common/guards/gql-auth.guard.ts](</c:/Users/ELCOT/Downloads/backend project/src/common/guards/gql-auth.guard.ts>)
- [src/common/guards/roles.guard.ts](</c:/Users/ELCOT/Downloads/backend project/src/common/guards/roles.guard.ts>)
- [prisma/schema.prisma](</c:/Users/ELCOT/Downloads/backend project/prisma/schema.prisma>)
- [prisma/seed.ts](</c:/Users/ELCOT/Downloads/backend project/prisma/seed.ts>)
- [src/orders/orders.service.ts](</c:/Users/ELCOT/Downloads/backend project/src/orders/orders.service.ts>)
- [src/payments/payments.service.ts](</c:/Users/ELCOT/Downloads/backend project/src/payments/payments.service.ts>)

## 10. Running Checklist

Use this order:

1. `npm install`
2. `npx prisma generate`
3. `npx prisma migrate dev`
4. `npx prisma db seed`
5. `npm run start:dev`

Then open `/graphql`, set an `x-user-id` header using a seeded user ID, and execute the sample operations above.
