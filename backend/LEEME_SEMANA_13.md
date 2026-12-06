# Semana 13
1. Inicia MySQL y ejecuta base_datos.sql. Configura DB_USER, DB_PASSWORD o application.properties según tu instalación (por defecto root sin contraseña, puerto 3306).
2. Si ya tienes la tabla antigua, haz una copia de seguridad. La guía indica ejecutar DROP TABLE estudiantes; dentro de bd_estudiantes para recrearla. Esto borra los datos; no lo hagas si necesitas conservarlos. En ese caso migra los DNI reales y permite carrera NULL antes de iniciar.
3. Abre la carpeta estudiantes en VS Code o IntelliJ. Ejecuta EstudiantesApplication o `mvnw.cmd spring-boot:run` (Windows), `./mvnw spring-boot:run` (Linux/macOS). Java 17 o superior. Se usa Spring Boot 4.0.0 en lugar de 4.2.0 del ZIP original para utilizar una versión publicada conocida.
4. Comprueba http://localhost:8080/api/estudiantes.
5. Abre frontend-estudiantes como carpeta en VS Code y ejecuta index.html con Live Server (puerto 5500). Bootstrap requiere internet. Alternativamente abre http://localhost:8080/ (copia estática incluida).
6. Registra, edita y elimina; verifica Network y Console y ejecuta SELECT * FROM estudiantes; en MySQL. Usa DNI distintos de ocho dígitos y correos distintos. No se han ejecutado pruebas reales con MySQL en este entorno.
