import {
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';

import { firstValueFrom } from 'rxjs';

import { UserResponseDto } from './dto/user-response.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { GetUserByIdRequestDto } from './dto/get-user-by-id-request.dto';
import { AuthGrpcService } from '../common/grpc/auth-grpc.interface';

@Injectable()
export class OrdersService implements OnModuleInit {
  private authService!: AuthGrpcService;

  constructor(
    @Inject('AUTH_PACKAGE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthGrpcService>('AuthService');
  }

  private readonly orders = [
    {
      id: 1001,
      product: 'Laptop Lenovo',
      userId: 1,
    },
    {
      id: 1002,
      product: 'Monitor LG',
      userId: 2,
    },
    {
      id: 1003,
      product: 'Mouse Logitech',
      userId: 1,
    },
  ];

  async findAll(): Promise<OrderResponseDto[]> {
    const result = await Promise.all(
      this.orders.map(async (order) => {
        const user = await this.getUserById({ userId: order.userId });
        return {
          ...order,
          user,
        };
      }),
    );

    return result;
  }

  async findOne(id: number): Promise<OrderResponseDto> {
    const order = this.orders.find((item) => item.id === id);

    if (!order) {
      throw new NotFoundException(`Order con id ${id} no encontrado`);
    }

    const user = await this.getUserById({ userId: order.userId });

    return {
      ...order,
      user,
    };
  }

  private async getUserById(
    payload: GetUserByIdRequestDto,
  ): Promise<UserResponseDto> {
    return firstValueFrom(this.authService.getUserById(payload));
  }
}
