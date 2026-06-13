import { join } from 'node:path';

import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: 'auth', // El mismo nombre que en `auth.proto`
      protoPath: join(__dirname, 'proto/auth.proto'), // Llamado al path de `auth.proto`
      url: '127.0.0.1:50051', // Local
      // url: '0.0.0.0:50051', // Kubernets
    },
  });

  await app.startAllMicroservices();

  await app.listen(3000); // Local
  // await app.listen(3000, '0.0.0.0'); // Kubernets
}

void bootstrap();
