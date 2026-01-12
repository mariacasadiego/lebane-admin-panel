# lebane-admin-panel
# Panel de Administración - Lebane

Panel de administración para la gestión de departamentos de Lebane desarrollado con React y Vite.

## Características

- Vista de listado con tabla paginada de departamentos
- Formulario para crear nuevos departamentos
- Drawer lateral con detalles y carousel de imágenes
- Manejo de errores y estados de carga
- Validación de formularios
- Soporte para URLs de S3 con fallback a imagen dummy
- Diseño responsivo

## Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn

## Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd lebane-admin-panel
```

2. Instala las dependencias:
```bash
npm install
```

## Ejecución

### Modo Desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Build de Producción
```bash
npm run build
```

### Preview del Build
```bash
npm run preview
```

## Testing

### Ejecutar Tests
```bash
npm test
```

### Ejecutar Tests con Cobertura
```bash
npm test -- --coverage
```

### Ejecutar Tests en Modo Watch
```bash
npm test -- --watch
```

### Envío de Reportes por Correo (SendGrid)

El proyecto está configurado para enviar automáticamente los reportes de tests por correo electrónico usando SendGrid.

#### Configuración

1. **Instalar dependencias (incluye @sendgrid/mail y dotenv):**
   ```bash
   npm install
   ```
   
   **Nota:** Si ya ejecutaste `npm install` antes de agregar SendGrid, necesitas ejecutarlo nuevamente para instalar las nuevas dependencias.

2. **Obtener API Key de SendGrid:**
   - Ve a [SendGrid](https://app.sendgrid.com/settings/api_keys)
   - Crea una nueva API Key con permisos de "Mail Send"
   - Copia la API Key generada

3. **Configurar variables de entorno:**
   - Copia el archivo `.env.example` a `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edita el archivo `.env` y configura las siguientes variables:
     ```env
     SENDGRID_API_KEY=tu_api_key_aqui
     SENDGRID_FROM_EMAIL=noreply@lebane.com
     SENDGRID_TO_EMAIL=tu-email@ejemplo.com
     ```
   - **Importante:** El correo `SENDGRID_FROM_EMAIL` debe estar verificado en SendGrid
   - **Múltiples destinatarios:** Para enviar a varios correos, sepáralos con comas:
     ```env
     SENDGRID_TO_EMAIL=email1@ejemplo.com,email2@ejemplo.com,email3@ejemplo.com
     ```

4. **Ejecutar tests con envío de correo:**
   ```bash
   npm run test:email
   ```
   O simplemente:
   ```bash
   npm test -- --coverage
   ```

El reporte se enviará automáticamente al correo configurado en `SENDGRID_TO_EMAIL` después de que los tests finalicen. El correo incluye:
- Resumen general de los tests (pasados, fallidos, pendientes)
- Información de cobertura de código (si se ejecuta con `--coverage`)
- Resultados detallados de cada archivo de test
- Mensajes de error para tests fallidos

**Nota:** Si las variables de entorno no están configuradas, los tests se ejecutarán normalmente pero no se enviará ningún correo.

## Estructura del Proyecto

```
src/
├── api/              # Servicios de API
│   └── departments.js
├── components/       # Componentes React
│   ├── DepartmentDrawer/
│   ├── DepartmentForm/
│   ├── DepartmentTable/
│   └── ImageThumbnail/
├── hooks/            # Custom hooks
│   ├── useDepartments.js
│   └── useDepartmentDetail.js
├── pages/            # Páginas
│   └── Dashboard.jsx
└── styles/           # Estilos globales
    └── global.scss
```

## API Endpoints

**URL Base:** `https://challenge.lebane.app/codechallenge/departamentos`

- **GET** `/codechallenge/departamentos?pagina=0&cantidad=25` - Listado paginado
- **GET** `/codechallenge/departamentos/{id}` - Detalle por ID
- **POST** `/codechallenge/departamentos` - Crear departamento

### Formato del Body para POST:
```json
{
  "nombre": "string",
  "codigo": "string",
  "ubicacion": "string"
}
```

**Nota:** Las imágenes se manejan por separado. El código intenta enviar JSON primero. Si el servidor rechaza con 415, automáticamente intenta con `multipart/form-data` como fallback.

## Tecnologías

- React 19 con Hooks
- Material-UI para componentes
- React Hook Form para manejo de formularios
- Axios para peticiones HTTP
- React Slick para carousel de imágenes
- SCSS para estilos
- Vite como build tool
- Jest y React Testing Library para testing
- SendGrid para envío de reportes de tests por correo

## Notas Importantes

- Los endpoints pueden fallar aleatoriamente. La aplicación maneja estos errores de manera ordenada.
- Las imágenes son links a buckets de S3. Si un link es inválido, se muestra automáticamente una imagen dummy.
- El formulario valida que no se ingresen más de 5 imágenes.
- El campo "Nombre" es obligatorio en el formulario.

## URLs de Prueba para Imágenes

**URLs que funcionan:**
- `https://picsum.photos/200/300`
- `https://via.placeholder.com/400x300`
- `https://bucket-name.s3.amazonaws.com/image.jpg`

**URLs para probar fallback:**
- `https://invalid-url-that-does-not-exist.com/image.jpg`

## Licencia

Este proyecto es parte de una prueba técnica para Lebane.
