import { Module } from '@nestjs/common';

import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { ClientsGrpcModule } from '../common/clients/clients-grpc.module';

@Module({
  imports: [ClientsGrpcModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
