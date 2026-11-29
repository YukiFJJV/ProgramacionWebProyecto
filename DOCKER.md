# Probar PsyLink con Docker

Se levantan únicamente el frontend y la API. La API usa una base de Neon existente; Compose no crea tablas ni ejecuta migraciones.

1. Copia `.env.docker.example` a `.env.docker`.
2. En `.env.docker`, configura la URL de conexión de Neon y una clave JWT aleatoria de al menos 32 caracteres. No compartas ni subas ese archivo.
3. Desde la raíz del repositorio, ejecuta:

   ```powershell
   docker compose up --build
   ```

4. Abre el frontend en <http://localhost:5173>. La API y su documentación de desarrollo estarán en <http://localhost:5220> y <http://localhost:5220/scalar>.
5. Para detener los contenedores, usa `Ctrl+C` y luego `docker compose down`.

La URL de Neon debe apuntar a una base cuyo esquema ya tenga aplicadas las migraciones del backend. Los puertos se enlazan solo a `localhost`.
