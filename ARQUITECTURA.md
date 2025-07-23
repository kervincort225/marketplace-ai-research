# Arquitectura del Microservicio ms-logiservicetoolkit

## Tabla de Contenidos
- [Resumen Ejecutivo](#resumen-ejecutivo)
- [Propósito y Dominio](#propósito-y-dominio)
- [Arquitectura General](#arquitectura-general)
- [Capas de la Aplicación](#capas-de-la-aplicación)
- [Stack Tecnológico](#stack-tecnológico)
- [Adaptadores de Entrada](#adaptadores-de-entrada)
- [Adaptadores de Salida](#adaptadores-de-salida)
- [Dominio y Entidades](#dominio-y-entidades)
- [Casos de Uso](#casos-de-uso)
- [Infraestructura Compartida](#infraestructura-compartida)
- [Observabilidad y Monitoreo](#observabilidad-y-monitoreo)
- [Configuración y Despliegue](#configuración-y-despliegue)
- [Patrones de Diseño](#patrones-de-diseño)
- [Dependencias Externas](#dependencias-externas)

## Resumen Ejecutivo

`ms-logiservicetoolkit` es un microservicio desarrollado en Go que forma parte del ecosistema logístico de Falabella. Su función principal es gestionar y coordinar operaciones relacionadas con órdenes de entrega, rutas de transporte, estados de paquetes y la integración con sistemas externos como TRMG (Transport Management) y Simpliroute.

## Propósito y Dominio

### Funcionalidades Principales
- **Gestión de Estados de Órdenes**: Actualización y sincronización de estados entre sistemas internos y TRMG
- **Creación de Visitas en Simpliroute**: Procesamiento de solicitudes para generar visitas de entrega
- **Cancelación de Órdenes**: Manejo de cancelaciones con trazabilidad y notificaciones
- **Consulta Masiva de Subórdenes**: Recuperación de información detallada de múltiples órdenes
- **Gestión de Entregas No Realizadas**: Marcado y seguimiento de órdenes no entregadas

### Contexto de Negocio
El microservicio opera dentro del dominio de **last-mile logistics** de Falabella, integrando múltiples sistemas para optimizar las operaciones de entrega final al cliente.

## Arquitectura General

### Patrón Arquitectónico
El microservicio sigue los principios de **Clean Architecture** (Hexagonal Architecture) con las siguientes características:

```
┌─────────────────────────────────────────────────┐
│                  Adaptadores de Entrada          │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────┐│
│  │   API REST  │  │ GCP Pub/Sub │  │ Health    ││
│  │ Controllers │  │Subscriptions│  │  Check    ││
│  └─────────────┘  └─────────────┘  └───────────┘│
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│                 Casos de Uso                    │
│  ┌────────────────────────────────────────────┐ │
│  │ • SendStateTrmg                            │ │
│  │ • SendSimplirouteVisitCreation             │ │
│  │ • CancelOrdenes                            │ │
│  │ • SuborderBatchRetrieval                   │ │
│  └────────────────────────────────────────────┘ │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│                   Dominio                       │
│  ┌────────────────────────────────────────────┐ │
│  │ Entidades: Order, Route, State, Package    │ │
│  │ Value Objects: Address, Customer, etc.     │ │
│  └────────────────────────────────────────────┘ │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│               Adaptadores de Salida             │
│ ┌──────────┐ ┌──────────┐ ┌─────────┐ ┌───────┐│
│ │PostgreSQL│ │Firestore │ │   HTTP  │ │ GCP   ││
│ │Repository│ │Repository│ │ Clients │ │Pub/Sub││
│ └──────────┘ └──────────┘ └─────────┘ └───────┘│
└─────────────────────────────────────────────────┘
```

### Principios de Diseño
1. **Inversión de Dependencias**: Los casos de uso no dependen de implementaciones concretas
2. **Separación de Responsabilidades**: Cada capa tiene responsabilidades bien definidas
3. **Inyección de Dependencias**: Uso del framework `einar-ioc` para gestión de dependencias
4. **Testabilidad**: Arquitectura que facilita unit testing y mocking

## Estructura del Proyecto

### Tree Graph del Código
```
ms-logiservicetoolkit/
├── app/
│   ├── adapter/
│   │   ├── in/                                    # Adaptadores de Entrada
│   │   │   ├── api/                              # REST API Controllers
│   │   │   │   ├── cancel_ordenes.go
│   │   │   │   ├── cancel_ordenes_test.go
│   │   │   │   ├── send_simpliroute_visit_creation.go
│   │   │   │   ├── send_simpliroute_visit_creation_test.go
│   │   │   │   ├── send_state_trmg.go
│   │   │   │   ├── send_state_trmg_test.go
│   │   │   │   ├── send_state_trmg_auth_test.go
│   │   │   │   ├── serve_docs.go
│   │   │   │   ├── serve_docs_test.go
│   │   │   │   └── suborder_batch_retrieval.go
│   │   │   └── gcpsubscription/                  # Pub/Sub Subscriptions
│   │   │       ├── visits_creation_requested_sub.go
│   │   │       └── visits_creation_requested_sub_test.go
│   │   └── out/                                  # Adaptadores de Salida
│   │       ├── firestore_repository/             # Repositorios Firestore
│   │       ├── gcppublisher/                     # Publishers GCP Pub/Sub
│   │       ├── postgresql_repository/            # Repositorios PostgreSQL
│   │       ├── restyclient/                      # Clientes HTTP (TRMG)
│   │       └── rtdb/                            # Firebase Realtime Database
│   ├── domain/                                   # Capa de Dominio
│   │   ├── cancel_order.go
│   │   ├── delivery_point_history.go
│   │   ├── mark_order_as_undelivered.go
│   │   ├── not_delivery.go
│   │   ├── order_action.go
│   │   ├── order_trmg.go
│   │   ├── paperless_states.go
│   │   ├── route.go
│   │   ├── send_suborder_trmg.go
│   │   ├── state.go
│   │   ├── suborder.go
│   │   ├── suborder_batch_retrieval.go
│   │   ├── transport_task_order.go
│   │   └── visits_creation_request.go
│   ├── shared/                                   # Infraestructura Compartida
│   │   ├── configuration/                        # Configuración
│   │   │   ├── conf.go
│   │   │   ├── env_loader.go
│   │   │   └── postgresql_conf.go
│   │   ├── constants/                           # Constantes
│   │   │   └── const.go
│   │   ├── infrastructure/                      # Infraestructura Core
│   │   │   ├── firebaseapp/                    # Firebase Integration
│   │   │   │   ├── firebase_app.go
│   │   │   │   └── firestoreclient/
│   │   │   │       └── client.go
│   │   │   ├── gcppubsub/                      # GCP Pub/Sub
│   │   │   │   ├── client.go
│   │   │   │   └── subscriptionwrapper/
│   │   │   │       ├── message_processor.go
│   │   │   │       └── subscription_manager.go
│   │   │   ├── healthcheck/                    # Health Checks
│   │   │   │   └── healthcheck.go
│   │   │   ├── httpresty/                      # HTTP Client
│   │   │   │   └── client.go
│   │   │   ├── middleware/                     # Middleware
│   │   │   │   └── firebase_auth.go
│   │   │   ├── observability/                  # Observabilidad
│   │   │   │   ├── log_provider.go
│   │   │   │   ├── meter_provider.go
│   │   │   │   ├── observability.go
│   │   │   │   ├── trace_provider.go
│   │   │   │   └── strategy/                   # Estrategias de Observabilidad
│   │   │   │       ├── constants.go
│   │   │   │       ├── datadog_grpc_log_provider.go
│   │   │   │       ├── datadog_grpc_trace_provider.go
│   │   │   │       ├── datadog_stdout_log_provider.go
│   │   │   │       ├── noop_meter_provider.go
│   │   │   │       ├── noop_stdout_log_provider.go
│   │   │   │       ├── noop_trace_provider.go
│   │   │   │       ├── openobserve_grpc_log_provider.go
│   │   │   │       ├── openobserve_grpc_meter_provider.go
│   │   │   │       └── openobserve_grpc_trace_provider.go
│   │   │   ├── postgresql/                     # PostgreSQL Connection
│   │   │   │   └── connection.go
│   │   │   ├── serverwrapper/                  # Server Wrapper
│   │   │   │   └── echo_wrapper.go
│   │   │   └── zrok/                           # Tunneling
│   │   │       └── tunnel.go
│   │   ├── openapi/                            # API Documentation
│   │   │   ├── script_api.go
│   │   │   ├── script_api_test.go
│   │   │   └── script_api.json
│   │   └── validator/                          # Request Validation
│   │       └── validator.go
│   └── usecase/                                # Casos de Uso
│       ├── cancel_ordenes.go
│       ├── logs.go
│       ├── send_simpliroute_visit_creation.go
│       ├── send_simpliroute_visit_creation_test.go
│       ├── send_state_from_last_route_trmg.go
│       ├── send_state_trmg.go
│       └── suborder_batch_retrieval.go
├── helmchart/                                   # Helm Charts
│   ├── Chart.yaml
│   ├── templates/
│   │   ├── _helpers.tpl
│   │   ├── autoscale.yml
│   │   ├── deployment.yaml
│   │   ├── docker-sec.yaml
│   │   └── service.yaml
│   └── values.yaml
├── mocks/                                       # Mocks para Testing
│   └── subscription_manager_mock.go
├── Dockerfile                                   # Container Definition
├── go.mod                                       # Go Module Definition
├── go.sum                                       # Go Dependencies Lock
├── main.go                                      # Entry Point
├── README.md                                    # Documentación Base
└── myapp_v1                                     # Binary/Artifact
```

## Capas de la Aplicación

### 1. Adaptadores de Entrada (`app/adapter/in/`)
Maneja las interfaces de entrada al sistema:

- **API REST** (`api/`): Endpoints HTTP para interacciones síncronas
- **GCP Subscriptions** (`gcpsubscription/`): Procesamiento de mensajes asíncronos

### 2. Casos de Uso (`app/usecase/`)
Contiene la lógica de aplicación y orquestación de procesos de negocio.

### 3. Dominio (`app/domain/`)
Define las entidades, value objects y reglas de negocio del sistema.

### 4. Adaptadores de Salida (`app/adapter/out/`)
Implementaciones para integración con sistemas externos:

- **Repositorios PostgreSQL**: Persistencia de datos principales
- **Repositorios Firestore**: Datos en tiempo real y sincronización
- **Clientes HTTP**: Integración con APIs externas (TRMG)
- **Publishers GCP**: Publicación de eventos

### 5. Infraestructura Compartida (`app/shared/`)
Componentes transversales como configuración, observabilidad, middleware, etc.

## Stack Tecnológico

### Lenguaje y Framework
- **Go 1.22.6**: Lenguaje principal
- **Echo v4**: Framework web para APIs REST
- **einar-ioc v2**: Framework de inyección de dependencias

### Bases de Datos y Almacenamiento
- **PostgreSQL**: Base de datos principal (con GORM ORM)
- **Firebase Firestore**: Datos en tiempo real y sincronización
- **Firebase Realtime Database**: Estados y actualizaciones en tiempo real

### Integración y Mensajería
- **Google Cloud Pub/Sub**: Mensajería asíncrona
- **gRPC**: Comunicación con servicios internos
- **HTTP/REST**: Integración con APIs externas

### Observabilidad
- **OpenTelemetry**: Framework de observabilidad
- **DataDog**: APM y monitoreo (producción)
- **OpenObserve**: Alternativa de logging y métricas
- **Zerolog/Logrus**: Librerías de logging

### Infraestructura
- **Docker**: Containerización
- **Kubernetes**: Orquestación
- **Helm**: Gestión de deployments
- **Google Cloud Platform**: Plataforma de nube

## Adaptadores de Entrada

### API REST Endpoints

| Endpoint | Método | Descripción | Autenticación |
|----------|--------|-------------|---------------|
| `/send-state-trmg` | POST | Envía estados de órdenes a TRMG | Firebase Auth |
| `/send-simpliroute-visits` | POST | Crea visitas en Simpliroute | No |
| `/cancel-ordenes` | POST | Cancela órdenes | No |
| `/suborder-batch-retrieval` | POST | Consulta masiva de subórdenes | No |
| `/health` | GET | Health check | No |
| `/server-doc` | GET | Documentación API | No |

### GCP Pub/Sub Subscriptions

- **logistic-toolkit-topic-sub**: Procesa solicitudes de creación de visitas desde sistemas externos

### Middleware de Seguridad

- **Firebase Authentication**: Validación de tokens JWT para endpoints críticos
- **CORS**: Configurado para dominios de Falabella
- **Request Validation**: Validación de payload usando go-playground/validator

## Adaptadores de Salida

### Repositorios PostgreSQL
- **SearchOrders**: Búsqueda de órdenes con criterios complejos
- **GetDeliveryPointHistory**: Historial de puntos de entrega
- **UpdateStates**: Actualización de estados de paquetes
- **SaveOrderAction**: Auditoría de acciones sobre órdenes
- **SuborderBatchRetrieval**: Consultas masivas optimizadas

### Repositorios Firestore
- **GetFirestoreDriverByRouteId**: Información de conductores desde Firestore

### Clientes HTTP (TRMG Integration)
- **AuthTrmg**: Autenticación con API TRMG
- **UpdateOrderV2/V3**: Actualización de estados en TRMG
- **GetOrderApiTrmg**: Consulta de información de órdenes

### Publishers GCP Pub/Sub
- **LogisticToolkitPublisher**: Publicación de eventos para otros microservicios

## Dominio y Entidades

### Entidades Principales

#### Order (Orden)
```go
type TransportTaskOrder struct {
    ID                  int64
    BusinessIdentifiers BusinessIdentifiers
    ReferenceID         string
    Visit               TranportTaskVisit
    Status              string
    Origin              Origin
    Destination         Destination
    Items               []Items
    Packages            []Packages
    // ... más campos
}
```

#### Route (Ruta)
```go
type Route struct {
    ID        int
    RtdbUID   string
    SubOrders SubOrders
}

type RouteDetail struct {
    DriverRut       string
    DriverFirstName string
    DriverLastName  string
    EnterpriseRut   string
    EnterpriseName  string
}
```

#### State (Estado)
```go
type State struct {
    ID          int
    CreatedAt   time.Time
    PackagesID  int64
    StateTypeID int64
    Code        int64
}
```

### Value Objects
- **Address**: Información de direcciones
- **Customer**: Datos del cliente
- **Package**: Información de paquetes
- **BusinessIdentifiers**: Identificadores de negocio

## Casos de Uso

### 1. SendStateTrmg
**Propósito**: Sincroniza estados de órdenes entre el sistema interno y TRMG

**Flujo**:
1. Obtiene historial de delivery points
2. Busca información del conductor en Firestore
3. Actualiza driver en la base de datos
4. Autentica con TRMG
5. Envía actualización de estado
6. Registra la acción realizada

### 2. SendSimplirouteVisitCreation
**Propósito**: Procesa solicitudes de creación de visitas en Simpliroute

**Flujo**:
1. Busca órdenes en base de datos
2. Obtiene información del centro de distribución
3. Publica evento para procesamiento asíncrono

### 3. CancelOrdenes
**Propósito**: Cancela órdenes con trazabilidad completa

**Flujo**:
1. Valida permisos y datos
2. Marca órdenes como canceladas
3. Registra auditoría de la acción

### 4. SuborderBatchRetrieval
**Propósito**: Consulta masiva de información de subórdenes

**Flujo**:
1. Procesa lista de códigos/LPNs
2. Ejecuta consulta optimizada
3. Agrupa resultados por LPN
4. Retorna información estructurada

## Infraestructura Compartida

### Configuración (`shared/configuration/`)
- **Conf**: Estructura centralizada de configuración
- **EnvLoader**: Carga de variables de entorno
- **PostgreSQLConfiguration**: Configuración específica de BD

### Observabilidad (`shared/infrastructure/observability/`)
- **Log Provider**: Múltiples estrategias (DataDog, OpenObserve, NoOp)
- **Trace Provider**: Trazabilidad distribuida
- **Meter Provider**: Métricas de aplicación

### Middleware (`shared/infrastructure/middleware/`)
- **Firebase Auth**: Validación de tokens
- **CORS**: Configuración de dominios permitidos
- **Request Logging**: Logging de requests HTTP

### Infraestructura de Datos
- **PostgreSQL Connection**: Pool de conexiones con tracing
- **Firebase App**: Configuración de Firebase
- **GCP Pub/Sub Client**: Cliente para mensajería

## Observabilidad y Monitoreo

### Estrategias de Observabilidad

#### DataDog (Producción)
- **APM**: Trazabilidad de requests
- **Logs**: Centralización de logs con contexto
- **Métricas**: KPIs de negocio y técnicos
- **Alertas**: Configuradas en deployment

#### OpenObserve (Alternativa)
- **gRPC Exporters**: Para logs, métricas y trazas
- **OTLP Protocol**: Estándar de observabilidad

#### Configuración por Ambiente
```go
// Estrategias disponibles:
- DataDogGrpcLogProvider
- DataDogStdoutLogProvider  
- OpenObserveGrpcLogProvider
- NoOpLogProvider
```

### Métricas Clave
- **Latencia de endpoints**
- **Tasa de errores por caso de uso**
- **Throughput de mensajes Pub/Sub**
- **Tiempo de respuesta de integraciones externas**

### Health Checks
- **Endpoint `/health`**: Estado del servicio
- **Database Health**: Conexión a PostgreSQL
- **External Services**: Conectividad con TRMG y Firebase

## Configuración y Despliegue

### Variables de Entorno
```bash
# Core Configuration
PORT=8080
ENVIRONMENT=production
PROJECT_NAME=ms-logiservicetoolkit

# Database
CONNECTION_STRING=postgresql://...

# Google Cloud
GOOGLE_PROJECT_ID=falabella-project
GOOGLE_APPLICATION_CREDENTIALS_B64=base64_credentials

# TRMG Integration
API_TRMG_USERNAME=client_id
API_TRMG_PASSWORD=client_secret  
API_TRMG_URL_AUTH=https://auth.trmg.com/
API_TRMG_URL=https://api.trmg.com/

# Observability
DD_SERVICE=ms-logiservicetoolkit
DD_TRACE_ENABLED=true
```

### Kubernetes Deployment
- **Multi-región**: Configurado para CL, PE, UY, CO, AR, MX
- **Autoscaling**: HPA configurado (1-2 replicas por país)
- **Resources**: 
  - Requests: 100m CPU, 128Mi Memory
  - Limits: 500m CPU, 2000Mi Memory

### Helm Chart
- **Service**: ClusterIP en puerto 80 → 8080
- **Deployment**: Rolling updates
- **ConfigMap/Secrets**: Gestión de configuración sensible

### CI/CD
- **GitLab CI**: Pipeline automatizado
- **Docker Build**: Multi-stage build optimizado
- **Security Scanning**: SAST integrado
- **Environment Promotion**: dev → staging → production

## Patrones de Diseño

### 1. Repository Pattern
Abstrae el acceso a datos con interfaces claras:
```go
type SearchOrders func(ctx context.Context, suborderIds []VisitsSuborders) ([]TransportTaskOrder, error)
```

### 2. Dependency Injection
Uso de `einar-ioc` para gestión automática de dependencias:

#### Diagrama de Clases - Inyección de Dependencias
```mermaid
classDiagram
    %% Interfaces (Contratos)
    class SendStateTrmg {
        <<interface>>
        +execute(ctx Context, routesRequest RoutesRequest) error
    }
    
    class GetDeliveryPointHistory {
        <<interface>>
        +execute(ctx Context, suborder int64, routeId int) DeliveryPointHistory, error
    }
    
    class GetFirestoreDriverByRouteId {
        <<interface>>
        +execute(ctx Context, routeId int) Driver, error
    }
    
    class AuthTrmg {
        <<interface>>
        +execute(ctx Context) string, error
    }
    
    class UpdateOrderV2 {
        <<interface>>
        +execute(ctx Context, deliveryOrder int64, deliveryPointHistory DeliveryPointHistory, detailRoute RouteDetail, token string) string, error
    }

    %% Implementaciones Concretas
    class SendStateTrmgImpl {
        -getDeliveryPointHistory GetDeliveryPointHistory
        -getFirestoreDriverByRouteId GetFirestoreDriverByRouteId
        -updateDriverInRoute UpdateDriverInRoute
        -authTrmg AuthTrmg
        -updateOrderV2 UpdateOrderV2
        -saveOrderAction SaveOrderAction
        +NewSendStateTrmg(deps...) SendStateTrmg
        +execute(ctx Context, routesRequest RoutesRequest) error
    }
    
    class PostgreSQLRepository {
        -connection *gorm.DB
        +NewGetDeliveryPointHistory(connection *gorm.DB) GetDeliveryPointHistory
        +execute(ctx Context, suborder int64, routeId int) DeliveryPointHistory, error
    }
    
    class FirestoreRepository {
        -client *firestore.Client
        +NewGetFirestoreDriverByRouteId(client *firestore.Client) GetFirestoreDriverByRouteId
        +execute(ctx Context, routeId int) Driver, error
    }
    
    class TrmgRestClient {
        -httpClient *resty.Client
        -config Conf
        +NewAuthTrmg(client *resty.Client, conf Conf) AuthTrmg
        +NewUpdateOrderV2(client *resty.Client, conf Conf) UpdateOrderV2
        +execute(ctx Context) string, error
    }

    %% IoC Container y Registry
    class EinarIoC {
        <<framework>>
        +Registry(constructors...)
        +LoadDependencies() error
    }
    
    class DependencyGraph {
        <<framework>>
        +PostgreSQLConnection
        +FirestoreClient
        +RestyClient
        +Configuration
    }

    %% Infrastructure Components
    class PostgreSQLConnection {
        +NewConnection(config PostgreSQLConfiguration) *gorm.DB
    }
    
    class FirestoreClient {
        +NewClient(conf Conf) *firestore.Client
    }
    
    class RestyClient {
        +NewClient() *resty.Client
    }
    
    class Configuration {
        +NewConf(envLoader EnvLoader) Conf
    }

    %% Relaciones de Implementación
    SendStateTrmgImpl ..|> SendStateTrmg : implements
    PostgreSQLRepository ..|> GetDeliveryPointHistory : implements
    FirestoreRepository ..|> GetFirestoreDriverByRouteId : implements
    TrmgRestClient ..|> AuthTrmg : implements
    TrmgRestClient ..|> UpdateOrderV2 : implements

    %% Relaciones de Dependencia (Inyección)
    SendStateTrmgImpl --> GetDeliveryPointHistory : depends on
    SendStateTrmgImpl --> GetFirestoreDriverByRouteId : depends on
    SendStateTrmgImpl --> AuthTrmg : depends on
    SendStateTrmgImpl --> UpdateOrderV2 : depends on
    
    PostgreSQLRepository --> PostgreSQLConnection : depends on
    FirestoreRepository --> FirestoreClient : depends on
    TrmgRestClient --> RestyClient : depends on
    TrmgRestClient --> Configuration : depends on

    %% IoC Container gestiona todas las dependencias
    EinarIoC --> DependencyGraph : manages
    DependencyGraph --> SendStateTrmgImpl : creates
    DependencyGraph --> PostgreSQLRepository : creates
    DependencyGraph --> FirestoreRepository : creates
    DependencyGraph --> TrmgRestClient : creates
    DependencyGraph --> PostgreSQLConnection : creates
    DependencyGraph --> FirestoreClient : creates
    DependencyGraph --> RestyClient : creates
    DependencyGraph --> Configuration : creates

    %% Anotaciones
    note for SendStateTrmgImpl "Constructor recibe todas las dependencias inyectadas automáticamente por einar-ioc"
    note for EinarIoC "Framework de IoC que resuelve el grafo de dependencias automáticamente"
    note for DependencyGraph "Registro declarativo de constructores en funciones init()"
```

#### Implementación del Patrón

**1. Registro de Dependencias:**
```go
func init() {
    ioc.Registry(
        NewSendStateTrmg,
        postgresql_repository.NewGetDeliveryPointHistory,
        firestore_repository.NewGetFirestoreDriverByRouteId,
        restyclient.NewAuthTrmg,
        restyclient.NewUpdateOrderV2,
        postgresql.NewConnection,
        firestoreclient.NewClient,
        httpresty.NewClient,
        configuration.NewConf,
    )
}
```

**2. Constructor con Inyección:**
```go
func NewSendStateTrmg(
    getDeliveryPointHistory postgresql_repository.GetDeliveryPointHistory,
    getFirestoreDriverByRouteId firestore_repository.GetFirestoreDriverByRouteId,
    updateDriverInRoute postgresql_repository.UpdateDriverInRoute,
    authTrmg restyclient.AuthTrmg,
    updateOrderV2 restyclient.UpdateOrderV2,
    saveOrderAction postgresql_repository.SaveOrderAction,
) SendStateTrmg {
    return func(ctx context.Context, routesRequest domain.RoutesRequest) error {
        // Implementación del caso de uso usando las dependencias inyectadas
    }
}
```

**3. Resolución Automática:**
El framework `einar-ioc` analiza las firmas de los constructores y resuelve automáticamente el grafo de dependencias, instanciando cada componente en el orden correcto.

### 3. Factory Pattern
Para configuración de observabilidad y clientes externos.

### 4. Strategy Pattern
Múltiples implementaciones de providers (DataDog, OpenObserve, NoOp).

### 5. Adapter Pattern
Adaptadores para integración con sistemas externos manteniendo interfaces internas.

## Dependencias Externas

### APIs Externas
- **TRMG API**: Sistema de gestión de transporte
  - Autenticación OAuth2
  - Rate limiting configurado
  - Circuit breaker implementado

### Servicios Google Cloud
- **Pub/Sub**: Mensajería asíncrona
- **Firestore**: Base de datos NoSQL
- **Firebase Auth**: Autenticación

### Bases de Datos
- **PostgreSQL**: Base de datos principal
  - Connection pooling
  - Prepared statements
  - Transaction management

### Servicios Internos
- **Simpliroute**: Optimización de rutas
- **Sistemas de Falabella**: Integración con ERP y otros microservicios

---

## Consideraciones de Arquitectura

### Escalabilidad
- **Horizontal**: Stateless design permite escalado horizontal
- **Database**: Queries optimizadas con índices apropiados
- **Caching**: Estrategia de caché para datos frecuentemente accedidos

### Resiliencia
- **Circuit Breaker**: Para integraciones externas
- **Retry Policies**: Configuradas en clientes HTTP
- **Graceful Shutdown**: Manejo adecuado de señales SIGTERM

### Seguridad
- **Authentication**: Firebase JWT tokens
- **Authorization**: Control de acceso por endpoint
- **Data Encryption**: TLS en tránsito, encriptación en reposo
- **Secrets Management**: Variables sensibles en Kubernetes secrets

### Performance
- **Connection Pooling**: PostgreSQL optimizado
- **Async Processing**: Pub/Sub para operaciones no críticas
- **Query Optimization**: Consultas SQL optimizadas
- **Memory Management**: Go garbage collector tuning

Este microservicio representa una implementación madura de Clean Architecture en Go, con un enfoque robusto en observabilidad, escalabilidad y mantenibilidad dentro del ecosistema logístico de Falabella. 