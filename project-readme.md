# Sistema de Recodificación de Ajustes de Inventario

## Descripción General del Proyecto

Este proyecto es un sistema integral diseñado para simplificar y optimizar la importación masiva de ajustes de inventario desde hojas de cálculo a una base de datos SQL Server. Desarrollado con una arquitectura robusta que separa el frontend y el backend, el sistema utiliza Django Rest Framework (DRF) para el backend y React con Vite para el frontend, proporcionando una solución eficiente y moderna para la gestión de datos de inventario.

La aplicación permite a los usuarios importar datos de manera intuitiva a través de una interfaz web, simplemente pegando la información directamente desde hojas de cálculo. Tras la importación, los datos son procesados, validados y almacenados de forma segura en la base de datos, asegurando la integridad y fiabilidad de la información.

## Estructura del Proyecto

El proyecto se organiza en dos componentes principales, frontend y backend, cada uno con su propio directorio y estructura de archivos:

```
/home/project/
├── backend/        # Directorio del backend Django
├── frontend/       # (Aunque no se muestra explícitamente, el frontend reside aquí implícitamente)
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── project-readme.md  # Este archivo
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── .vite/
└── .bolt/
```

### Frontend

El frontend, construido con React y Vite, se enfoca en proporcionar una interfaz de usuario interactiva y amigable para la importación de datos.

**Tecnologías Clave:**

*   **React:** Biblioteca para construir interfaces de usuario dinámicas y reactivas.
*   **TypeScript:**  Lenguaje que añade tipado estático a JavaScript, mejorando la mantenibilidad y detección de errores.
*   **Vite:**  Bundler y servidor de desarrollo rápido para aplicaciones web modernas.
*   **Tailwind CSS:** Framework CSS utility-first para un diseño rápido y consistente.
*   **lucide-react:** Biblioteca de iconos para una interfaz visualmente atractiva.
*   **react-router-dom:** Para la gestión de la navegación en la aplicación frontend (si aplica).

### Backend

El backend, desarrollado con Django Rest Framework, se encarga de la lógica del servidor, la gestión de la base de datos y la API REST.

**Tecnologías Clave:**

*   **Python:** Lenguaje de programación principal del backend.
*   **Django:** Framework web de alto nivel para Python, que facilita el desarrollo rápido y seguro.
*   **Django Rest Framework (DRF):**  Extensión de Django para construir APIs RESTful potentes y flexibles.
*   **django-cors-headers:** Para gestionar políticas CORS y permitir la comunicación con el frontend.
*   **python-dotenv:** Para la gestión de variables de entorno, crucial para la configuración y seguridad.
*   **SQL Server:** Base de datos relacional utilizada para el almacenamiento de datos.
*   **django-mssql-backend:** (Implícito) Backend de Django para la conexión con bases de datos SQL Server.

### Aplicación Django "importer"

Dentro del backend Django, la aplicación `importer` es la encargada de la lógica de importación de datos.

**Archivos Relevantes:**

*   `admin.py`: Configuración de la interfaz de administración de Django para la aplicación `importer`.
*   `apps.py`: Configuración general de la aplicación `importer`.
*   `models.py`: Definición de los modelos de datos que representan las tablas en la base de datos.
*   `serializers.py`: Serializadores para convertir los modelos de Django a JSON y viceversa, facilitando la comunicación API.
*   `urls.py`: Definición de las URLs específicas de la aplicación `importer`, que exponen los endpoints de la API REST.
*   `views.py`: Lógica de las vistas de Django que manejan las peticiones HTTP a la API REST, la validación de datos y la interacción con los modelos.

## Flujo de Importación de Datos

1.  **Captura de Datos en el Frontend:** El usuario pega datos tabulares desde una hoja de cálculo en un área de texto del frontend.
2.  **Envío al Backend (Llamada Asíncrona):** El frontend envía los datos al backend mediante una petición HTTP POST asíncrona a un endpoint de la API REST (`/api/import_data/`, por ejemplo). Se utiliza la API `fetch` de JavaScript para realizar esta llamada.
3.  **Procesamiento y Validación en el Backend:**
    *   El backend Django recibe los datos en la vista correspondiente (`views.py` de la aplicación `importer`).
    *   Los datos son deserializados y validados utilizando los `serializers.py`, asegurando que cumplen con las reglas de negocio y el formato esperado.
    *   Se realizan validaciones adicionales en la vista para garantizar la integridad de los datos.
4.  **Almacenamiento en la Base de Datos:** Si los datos son válidos, se almacenan en la base de datos SQL Server utilizando los modelos definidos en `models.py`.
5.  **Respuesta al Frontend:** El backend responde al frontend con un mensaje JSON, indicando el éxito o fallo de la importación, y detalles sobre cualquier error ocurrido durante la validación o el procesamiento.
6.  **Feedback al Usuario en el Frontend:** El frontend procesa la respuesta del backend y muestra un mensaje al usuario, informando sobre el resultado de la importación. En caso de éxito, se notifica la importación exitosa. En caso de error, se muestran mensajes claros y concisos que ayudan al usuario a entender y corregir los problemas.

### Detalles de las Llamadas Asíncronas al Backend

La comunicación asíncrona entre el frontend y el backend es un aspecto crucial para la experiencia del usuario. Se implementa principalmente utilizando la API `fetch` de JavaScript, que permite realizar peticiones HTTP sin bloquear el hilo principal del navegador, manteniendo la interfaz de usuario responsiva.

**Mecanismos Utilizados:**

1.  **`fetch` API:**  Utilizada para iniciar las peticiones HTTP al backend. Retorna una Promesa que se resuelve cuando el servidor responde.

    **Ejemplo Conceptual (Frontend - Petición POST con `fetch`):**

    ```javascript
    const dataToImport = /* ... datos del usuario ... */;
    const apiEndpoint = '/api/import_data/';

    fetch(apiEndpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: dataToImport })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error HTTP! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('Respuesta del backend:', data);
        alert('Datos importados correctamente');
    })
    .catch(error => {
        console.error('Error al importar datos:', error);
        alert('Error al importar datos. Inténtalo de nuevo.');
    });
    ```

2.  **Promesas (`.then`, `.catch`):**  Manejo de la respuesta del backend y errores.
    *   `.then()`:  Se encadena para procesar la respuesta exitosa (código HTTP 2xx). El primer `.then()` verifica si la respuesta fue exitosa (`response.ok`) y luego parsea el cuerpo de la respuesta como JSON (`response.json()`). El segundo `.then()` procesa los datos JSON recibidos.
    *   `.catch()`:  Maneja errores que ocurren durante la petición o en el procesamiento de la respuesta (ej. errores de red, errores del servidor, errores en `.then()`).

3.  **`async/await` (Opcional):**  Posibilidad de usar `async/await` para simplificar el código asíncrono, haciéndolo más legible y similar a código síncrono.

    **Ejemplo Conceptual (Frontend - Petición POST con `async/await`):**

    ```javascript
    async function importarDatos(dataToImport) {
        const apiEndpoint = '/api/import_data/';
        try {
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ data: dataToImport })
            });

            if (!response.ok) {
                throw new Error(`Error HTTP! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Respuesta del backend:', data);
            alert('Datos importados correctamente');

        } catch (error) {
            console.error('Error al importar datos:', error);
            alert('Error al importar datos. Inténtalo de nuevo.');
        }
    }
    ```

## Próximos Pasos para el Desarrollo

1.  **Implementación Completa del Frontend:** Desarrollar todos los componentes de React necesarios para la interfaz de usuario, incluyendo la captura de datos, previsualización (si se decide implementar) y feedback al usuario.
2.  **Desarrollo de Endpoints de la API REST en Django:** Crear las vistas en Django (`backend/importer/views.py`) para manejar la recepción, validación y procesamiento de los datos importados.
3.  **Implementación Detallada de la Lógica de Validación:** Definir y codificar las reglas de validación de datos en `serializers.py` y `views.py` para asegurar la calidad de los datos.
4.  **Conexión y Configuración de la Base de Datos SQL Server:** Asegurar la correcta configuración de la conexión a SQL Server en `settings.py` y verificar la instalación y configuración de `django-mssql-backend`.
5.  **Pruebas Exhaustivas:** Escribir pruebas unitarias para el backend y pruebas de integración para el sistema completo, garantizando la funcionalidad y robustez.
6.  **Documentación Adicional de la API:** Documentar detalladamente los endpoints de la API REST del backend para facilitar la integración y el mantenimiento.
7.  **Mejoras en el Manejo de Errores:** Implementar un manejo de errores robusto y amigable tanto en el frontend como en el backend, proporcionando información útil para la resolución de problemas.
8.  **Consideraciones de Seguridad:** Implementar medidas de seguridad como validación de entradas, protección contra CSRF y configuración adecuada de CORS para proteger la aplicación.

Este documento proporciona una visión global y detallada del proyecto "Sistema de Recodificación de Ajustes de Inventario", sirviendo como guía para desarrolladores que deseen entender, contribuir o mantener el sistema.
