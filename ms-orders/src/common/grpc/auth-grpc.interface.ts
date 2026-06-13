import { Observable } from 'rxjs';

import { GetUserByIdRequestDto } from '../../orders/dto/get-user-by-id-request.dto';
import { UserResponseDto } from '../../orders/dto/user-response.dto';

export interface AuthGrpcService {
  getUserById(data: GetUserByIdRequestDto): Observable<UserResponseDto>;
  // OJO:
  // Aunque en el `auth.proto` el método se llama `GetUserById`
  // en TypeScript se consume como `getUserById`
  // porque NestJS expone los métodos gRPC en lower camel case.
}
