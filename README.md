# POC NestJS Microservices gRPC

## Descripción

Prueba de concepto (POC) para demostrar la comunicación entre microservicios utilizando gRPC en NestJS, siguiendo la documentación oficial del framework.

La solución utiliza Protocol Buffers (protobuf) como contrato de comunicación entre servicios, permitiendo una comunicación fuertemente tipada, eficiente y optimizada para entornos distribuidos.

Esta implementación evita el uso de protocolos HTTP internos y brokers de mensajería como RabbitMQ, Kafka o NATS.

## Objetivo

Validar el mecanismo de comunicación síncrona entre microservicios utilizando:

- Transport.GRPC
- Protocol Buffers (.proto)
- @GrpcMethod()
- ClientGrpc
- getService()
- firstValueFrom()

Además, evaluar una arquitectura compatible con despliegues futuros en Kubernetes.

## Microservicios

La solución está compuesta por dos microservicios:

### MS-AUTH

Microservicio responsable de la gestión de usuarios.

#### Funciones principales:

- Exponer endpoints HTTP para consulta de usuarios.
- Exponer servicios gRPC mediante @GrpcMethod().
- Responder solicitudes provenientes de otros microservicios.
- Definir el contrato gRPC mediante Protocol Buffers.

### MS-ORDERS

Microservicio responsable de la gestión de órdenes.

#### Funciones principales:

- Exponer endpoints HTTP para consulta de órdenes.
- Almacenar únicamente el identificador del usuario (userId).
- Consultar información del usuario al microservicio MS-AUTH mediante gRPC.

## Contrato gRPC

La comunicación entre ambos microservicios se define mediante un archivo Protocol Buffer compartido.

### auth.proto

```proto
syntax = "proto3";

package auth;

service AuthService {
  rpc GetUserById (GetUserByIdRequest) returns (UserResponse) {}
}

message GetUserByIdRequest {
  int32 userId = 1;
}

message UserResponse {
  int32 id = 1;
  string name = 2;
  string email = 3;
}
```

## Arquitectura General

### Diagrama Flujo en Entorno Local

```mermaid
flowchart TD
    A[Cliente HTTP] -->|HTTP GET /orders| B[MS-ORDERS HTTP<br/>localhost:3001]

    B -->|gRPC AuthService.GetUserById| C[MS-AUTH gRPC<br/>127.0.0.1:50051]

    C -->|GrpcMethod<br/>GetUserById| D[UsersService]

    D -->|Usuario encontrado| C
    C -->|Respuesta gRPC| B
    B -->|Orden + Usuario| A
```

### Diagrama Flujo en Kubernets

```mermaid
flowchart TD
    A[Cliente externo] -->|HTTP| B[Ingress / API Gateway]

    B -->|HTTP GET /orders| C[Service ms-orders<br/>ClusterIP]

    C --> D[Pod ms-orders<br/>HTTP: 3001]

    D -->|gRPC host: ms-auth<br/>port: 50051| E[Service ms-auth<br/>ClusterIP]

    E -->|gRPC targetPort: 50051| F[Pod ms-auth<br/>gRPC: 50051<br/>HTTP: 3000]

    F -->|GrpcMethod<br/>GetUserById| G[UsersService]

    G -->|Usuario encontrado| F
    F -->|Respuesta gRPC| D
    D -->|Orden + Usuario| B
    B -->|Respuesta HTTP| A
```

## Flujo de Comunicación

### 1. Consulta HTTP

El cliente realiza una solicitud:

```bash
GET /orders/1001
```

### 2. Consulta gRPC

MS-ORDERS consume el servicio remoto:

```typescript
this.authService.getUserById({
  userId: 1,
});
```

### 3. Resolución en MS-AUTH

MS-AUTH recibe la solicitud mediante:

```typescript
@GrpcMethod('AuthService', 'GetUserById')
```

### 4. Respuesta gRPC

MS-AUTH devuelve:

```json
{
  "id": 1,
  "name": "Carlos Santander",
  "email": "carlos@mail.com"
}
```

### 5. Respuesta HTTP Final

MS-ORDERS construye:

```json
{
  "id": 1001,
  "product": "Laptop Lenovo",
  "userId": 1,
  "user": {
    "id": 1,
    "name": "Carlos Santander",
    "email": "carlos@mail.com"
  }
}
```

## Consideraciones para Kubernets

### No utilizar IPs de Pods

Los Pods son efímeros y sus direcciones IP pueden cambiar debido a:

- Reinicios
- Reprogramación de Pods
- Escalamiento horizontal
- Actualizaciones de despliegue

Por esta razón, los microservicios nunca deben comunicarse utilizando direcciones IP de Pods.

#### Incorrecto:

```text
host: '10.244.0.15';
```

#### Correcto:

```text
host: 'ms-auth';
```

### Utilizar Services

Kubernetes proporciona una dirección estable mediante objetos Service.

#### Ejemplo:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: ms-auth
spec:
  type: ClusterIP
  selector:
    app: ms-auth
  ports:
    - name: http
      protocol: TCP
      port: 3000
      targetPort: 3000
    - name: grpc
      protocol: TCP
      port: 50051
      targetPort: 50051
```

### Escalabilidad

Al utilizar un Service:

```text
ms-auth
```

Kubernetes distribuirá automáticamente las solicitudes gRPC entre múltiples Pods disponibles.

Ejemplo:

```text
Service ms-auth
       │
       ├── Pod ms-auth-1
       ├── Pod ms-auth-2
       └── Pod ms-auth-3
```

Esto permite escalar horizontalmente sin realizar cambios en el código fuente.

## Ventajas de la Solución

- Comunicación nativa de NestJS mediante gRPC.
- Contratos fuertemente tipados mediante Protocol Buffers.
- Menor tamaño de payload que JSON.
- Mejor rendimiento que HTTP REST para comunicación interna.
- Compatible con Kubernetes.
- Fácil escalamiento horizontal.
- Menor acoplamiento entre servicios.
- Posibilidad de generación automática de clientes en otros lenguajes.
- Preparada para arquitecturas distribuidas empresariales.

## Tecnologías Utilizadas

- NestJS
- TypeScript
- gRPC
- Protocol Buffers (protobuf)
- RxJS
- Docker
- Kubernetes
- Ingress Controller
- ClusterIP Services

## Comparación TCP vs gRPC

| Característica              | TCP NestJS | gRPC          |
| --------------------------- | ---------- | ------------- |
| Contrato formal             | No         | Sí (.proto)   |
| Interoperabilidad           | NestJS     | Multilenguaje |
| Tipado                      | Manual     | Automático    |
| Performance                 | Alta       | Muy Alta      |
| Curva de aprendizaje        | Baja       | Media         |
| Kubernetes                  | Excelente  | Excelente     |
| Recomendado para producción | Sí         | Sí            |
| Estándar empresarial        | Medio      | Alto          |

## Conclusión

Esta prueba de concepto valida que NestJS permite implementar una arquitectura de microservicios utilizando gRPC para comunicación interna entre servicios.

La utilización de Protocol Buffers proporciona contratos explícitos, tipado fuerte y compatibilidad multilenguaje, convirtiendo a gRPC en una excelente alternativa para arquitecturas empresariales distribuidas.

La solución mantiene separación de responsabilidades entre dominios, evita dependencias HTTP internas y se encuentra preparada para ser desplegada en entornos Kubernetes mediante Services y DNS internos del clúster.
