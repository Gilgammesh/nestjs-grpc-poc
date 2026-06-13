import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { UsersService } from './users.service';
import type { GetUserByIdRequestDto } from './dto/get-user-by-id-request.dto';
import type { UserResponseDto } from './dto/user-response.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // En gRPC NestJS usa @GrpcMethod() para asociar el método del controller
  // con el RPC definido en el .proto.
  // Además, los métodos gRPC definidos en PascalCase en el .proto
  // se exponen en el cliente en lower camel case.
  @GrpcMethod('AuthService', 'GetUserById')
  getUserById(data: GetUserByIdRequestDto): UserResponseDto {
    return this.usersService.findOne(data.userId);
  }
}
