# Sistema de Gestión de Estudiantes

## Descripción
Aplicación web para registrar y consultar estudiantes. El frontend consume una API REST y los datos se guardan en MySQL.

## Tecnologías
- HTML5, CSS3, Bootstrap y JavaScript
- API REST con Spring Boot
- Spring Data JPA
- MySQL

## Estructura
- `frontend-estudiantes/`: interfaz web (index.html, style.css, app.js)
- `backend/`: API REST con Spring Boot (controller, entity, repository)

## Requisitos
- Java y Maven (el proyecto incluye `mvnw`)
- MySQL con la base `bd_estudiantes`
- Navegador y VS Code con la extensión Live Server

## Ejecución local
1. Iniciar MySQL y crear la base de datos `bd_estudiantes`.
2. Crear el archivo `backend/src/main/resources/application-local.properties` con la contraseña de tu MySQL local: `spring.datasource.password=TU_CONTRASEÑA`. Este archivo no se sube a GitHub.
3. Ejecutar el backend (puerto 8081): en la carpeta `backend`, `./mvnw spring-boot:run`.
4. Iniciar el frontend con Live Server desde la carpeta `frontend-estudiantes`.
5. Abrir `http://127.0.0.1:5500/index.html` en el navegador.

## Endpoints
Base: `http://localhost:8081/api/estudiantes`
- `GET /api/estudiantes`: lista los estudiantes
- `GET /api/estudiantes/{id}`: busca por id
- `POST /api/estudiantes`: registra un estudiante
- `PUT /api/estudiantes/{id}`: actualiza un estudiante
- `DELETE /api/estudiantes/{id}`: elimina un estudiante

## Autor
Erika Yucra (GitHub: magaly369)
