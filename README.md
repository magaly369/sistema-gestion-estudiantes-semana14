# Sistema de Gestión de Estudiantes

Aplicación web con API REST para registrar, listar, actualizar y eliminar estudiantes.

## Tecnologías

- Backend: Java 17, Spring Boot 4, Spring Data JPA, Bean Validation
- Base de datos: MySQL (bd_estudiantes)
- Frontend: HTML, CSS, JavaScript y Bootstrap 5
- Pruebas: JUnit 5, Mockito y MockMvc
- Despliegue: Docker

## Requisitos

- JDK 17 o superior
- MySQL (XAMPP)
- Visual Studio Code con Live Server
- Docker (opcional)

## Cómo ejecutar

1. Inicia MySQL y crea la base de datos `bd_estudiantes`.
2. Define las variables de entorno `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`
   (si no, se usan los valores por defecto de `application.properties`).
3. En la carpeta `backend`: `./mvnw spring-boot:run` (puerto 8081).
4. Abre `frontend-estudiantes/index.html` con Live Server (puerto 5500).

### Con Docker

```
cd backend
docker build -t estudiantes-api .
docker run --rm -p 8081:8081 -e DB_URL="jdbc:mysql://host.docker.internal:3306/bd_estudiantes?serverTimezone=America/Lima&allowPublicKeyRetrieval=true&useSSL=false" -e DB_USERNAME=root -e DB_PASSWORD= estudiantes-api
```

## Endpoints

| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | /api/estudiantes | Listar | 200 |
| GET | /api/estudiantes/{id} | Buscar | 200, 404 |
| POST | /api/estudiantes | Registrar | 201, 400, 409 |
| PUT | /api/estudiantes/{id} | Actualizar | 200, 400, 404, 409 |
| DELETE | /api/estudiantes/{id} | Eliminar | 204, 404 |

## Validaciones

- Nombres y apellidos obligatorios (2 a 60 caracteres)
- DNI de exactamente 8 dígitos, único
- Correo con formato válido, único
- Edad obligatoria, entre 15 y 100

## Manejo de errores

| Código | Significado |
|---|---|
| 400 | Datos inválidos (con el detalle por campo) |
| 404 | Estudiante no encontrado |
| 409 | DNI o correo duplicado |
| 500 | Error interno del servidor |

## Seguridad

- Validación en frontend y en backend.
- El frontend usa `textContent` para evitar XSS.
- Confirmación antes de eliminar.
- Credenciales de la base de datos mediante variables de entorno.

## Pruebas

```
cd backend
./mvnw test
```

## Autor

Magaly - [tu instituto o universidad]