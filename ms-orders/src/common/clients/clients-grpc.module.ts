import { join } from 'node:path';

import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'auth', // El mismo nombre que en `auth.proto`
          protoPath: join(__dirname, '../../proto/auth.proto'), // Llamado al path de `auth.proto`
          url: '127.0.0.1:50051', // Local
          // url: 'ms-auth:50051', // Kubernets
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class ClientsGrpcModule {}
