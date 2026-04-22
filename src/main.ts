import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PrismaService } from './prisma/prisma.service';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableShutdownHooks();
  await app.get(PrismaService).enableShutdownHooks(app);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`Food ordering backend is running on http://localhost:${port}/graphql`);
}

bootstrap();
