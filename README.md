# 📺 Dashboard de Eventos - Universidad Los Libertadores

Sistema integral de gestión y visualización de eventos en pantalla grande, con backend API REST y panel de administración. Diseño institucional moderno con paleta blanco + azul del logo universitario.

## ✨ Características

### 🎯 Dashboard Público (`/`)
- **Dos vistas automáticas**: Tabla de eventos y Calendario semanal
- **Rotación automática**: Cambia entre vistas cada 12 segundos
- **Navegación automática**: Avanza por días/semanas automáticamente
- **Reloj y fecha en vivo**: Actualización cada segundo
- **Actualización de datos**: Sincronización cada 30 segundos sin recargar
- **Diseño institucional**: Paleta blanco + azul (colores del logo)
- **Optimizado para TV**: Tipografía grande, fullscreen, controles visuales mínimos

### ⚙️ Panel Admin (`/admin`)
- **CRUD completo**: Crear, leer, actualizar y eliminar eventos
- **Formulario intuitivo**: Con validación en tiempo real
- **Lista editable**: Vista rápida de todos los eventos
- **Acciones rápidas**: Botones editar/eliminar en cada evento
- **Feedback inmediato**: Mensajes de éxito/error

### 🔌 Backend API
- **Express.js**: Servidor HTTP ligero y rápido
- **REST API**: Endpoints GET, POST, PUT, DELETE
- **Persistencia JSON**: Datos guardados en `data/events.json`
- **CORS habilitado**: Accesible desde cualquier origen
- **Sin dependencias pesadas**: Solo Express, body-parser y CORS

## 📋 Estructura del Proyecto

```
asd/
├── server.js                 # Backend Express (API REST)
├── package.json              # Dependencias de Node.js
├── data/
│   └── events.json           # Base de datos de eventos (persistencia)
├── public/
│   ├── index.html            # Dashboard público
│   ├── styles.css            # Estilos institucionales
│   ├── app.js                # Lógica del dashboard
│   ├── admin.html            # Panel de administración
│   └── admin.js              # Lógica del admin
└── README.md                 # Este archivo
```

## 🚀 Instalación y Uso

### Requisitos
- **Node.js 14+** (descargable desde https://nodejs.org)
- Navegador moderno (Chrome, Firefox, Edge, Safari)

### Paso 1: Instalar dependencias

```cmd
cd c:\Users\tato1\Desktop\asd
npm install
```

### Paso 2: Iniciar el servidor

```cmd
npm start
```

Verás un mensaje como:
```
╔════════════════════════════════════════════════════════════╗
║  📺 Dashboard de Eventos - Universidad Los Libertadores   ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  🌐 Dashboard Público:  http://localhost:3000          ║
║  ⚙️  Panel Admin:       http://localhost:3000/admin     ║
║                                                            ║
║  API disponible en:     http://localhost:3000/api/events  ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
```

### Paso 3: Abrir en navegador

- **Dashboard**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin

## 📝 Formato de Eventos

Cada evento en `data/events.json` tiene esta estructura:

```json
{
  "id": 1,
  "titulo": "Actividad cultural de apertura",
  "lugar": "Auditorio Principal",
  "horaInicio": "2026-03-17T09:00:00",
  "horaFin": "2026-03-17T10:30:00",
  "descripcion": "Ceremonia inaugural con presentaciones artísticas",
  "tipo": "cultural"
}
```

### Campos obligatorios:
- `titulo`: Nombre del evento
- `lugar`: Ubicación
- `horaInicio`: Fecha y hora inicio (ISO 8601)
- `horaFin`: Fecha y hora fin (ISO 8601)
- `tipo`: `cultural`, `volunteer`, `gallery`, `workshop`

### Campos opcionales:
- `descripcion`: Descripción breve del evento
- `id`: Se genera automáticamente

## 🎨 Tipos de Eventos y Colores

| Tipo | Color | Uso |
|------|-------|-----|
| `cultural` | Rojo (#E8534A) | Actividades culturales, conferencias |
| `volunteer` | Verde (#2B9E4E) | Voluntariado, participación |
| `gallery` | Púrpura (#8B5CF6) | Exposiciones, galerías, proyecciones |
| `workshop` | Naranja (#F59E0B) | Talleres, capacitaciones |

## 🔗 API REST Endpoints

### GET - Obtener todos los eventos
```
GET http://localhost:3000/api/events
```

Respuesta:
```json
[
  { "id": 1, "titulo": "...", "lugar": "...", ... },
  { "id": 2, "titulo": "...", "lugar": "...", ... }
]
```

### GET - Obtener evento por ID
```
GET http://localhost:3000/api/events/1
```

### POST - Crear nuevo evento
```
POST http://localhost:3000/api/events
Content-Type: application/json

{
  "titulo": "Mi evento",
  "lugar": "Salón A",
  "horaInicio": "2026-03-20T10:00:00",
  "horaFin": "2026-03-20T11:30:00",
  "descripcion": "Evento de prueba",
  "tipo": "workshop"
}
```

### PUT - Actualizar evento
```
PUT http://localhost:3000/api/events/1
Content-Type: application/json

{
  "titulo": "Título actualizado",
  "lugar": "Nuevo lugar",
  ...
}
```

### DELETE - Eliminar evento
```
DELETE http://localhost:3000/api/events/1
```

## ⚙️ Configuración

Para modificar los intervalos de rotación, edita `public/app.js`:

```javascript
const ROTATION_INTERVAL = 12000;      // Cambio de vista (ms)
const REFRESH_INTERVAL = 30000;       // Actualización datos (ms)
const WEEK_ROTATION_INTERVAL = 45000; // Cambio de semana/día (ms)
```

## 📱 Uso del Dashboard

### Controles automáticos:
- Cambia de vista (tabla ↔ calendario) cada 12 segundos
- Avanza a próximo día/semana cada 45 segundos
- Actualiza datos cada 30 segundos (sin recargar)

### Controles manuales:
- **Dots (abajo)**: Haz clic para cambiar vista manualmente
- **Botones de navegación**: Cambia día/semana (pausa auto-rotación)
- **Reloj y fecha**: Se actualiza en vivo cada segundo

## 💻 Uso del Panel Admin

1. Abre http://localhost:3000/admin
2. **Formulario izquierda**: Completa los datos del evento
3. **Lista derecha**: Ve todos los eventos registrados
4. **Editar**: Haz clic para cargar un evento en el formulario
5. **Eliminar**: Elimina un evento (pide confirmación)

## 🎬 Despliegue en TV/Kiosco

### Modo automático (recomendado):
1. Abre el dashboard en modo fullscreen
2. El navegador iniciará en fullscreen automáticamente
3. Las rotaciones y actualizaciones funcionan sin intervención

### Configuración de Kiosco (Windows):
1. Instala el navegador en modo kiosco
2. Crea un acceso directo con:
   ```
   chrome.exe --start-fullscreen http://localhost:3000
   ```
3. Configura el inicio automático en tareas programadas

## 🛠️ Solución de Problemas

### "npm: command not found"
- Instala Node.js desde https://nodejs.org
- Reinicia la terminal

### "Error: EADDRINUSE :::3000"
- El puerto 3000 está ocupado
- Cierra otras aplicaciones o cambia el puerto en `server.js`

### Dashboard no carga
- Verifica que el servidor esté corriendo (`npm start`)
- Abre la consola del navegador (F12) para ver errores
- Comprueba que `http://localhost:3000` sea accesible

### Los eventos no se actualizan
- Espera 30 segundos (refresh automático)
- O abre admin panel y añade/edita un evento
- Recarga el dashboard (F5)

## 📊 Ejemplos de Uso

### Agregar evento rápido desde API (usando curl):
```cmd
curl -X POST http://localhost:3000/api/events ^
  -H "Content-Type: application/json" ^
  -d "{\"titulo\":\"Mi Evento\",\"lugar\":\"Sala A\",\"horaInicio\":\"2026-03-20T14:00:00\",\"horaFin\":\"2026-03-20T16:00:00\",\"tipo\":\"workshop\"}"
```

### Editar evento desde línea de comandos:
```cmd
curl -X PUT http://localhost:3000/api/events/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"titulo\":\"Título nuevo\"}"
```

## 🎨 Personalización

### Cambiar paleta de colores:
Edita `public/styles.css` en la sección `:root`:

```css
:root {
    --color-primary: #1F5B88;      /* Azul principal */
    --color-secondary: #2B7BB0;    /* Azul secundario */
    --color-accent: #D4A853;       /* Dorado suave */
    --color-bg: #FFFFFF;           /* Blanco */
    ...
}
```

### Agregar nuevo tipo de evento:
1. En `public/styles.css`, agrega una clase:
   ```css
   .event-miTipo {
       background: linear-gradient(135deg, #color1 0%, #color2 100%) !important;
   }
   ```

2. En `public/app.js` y `public/admin.js`, agrega al mapeo de colores:
   ```javascript
   const EVENT_COLORS = {
       ...
       miTipo: '#color'
   };
   ```

3. En `public/admin.html`, agrega la opción:
   ```html
   <option value="miTipo">Mi Tipo</option>
   ```

## 📞 Soporte

- **Documentación**: Revisa este README
- **Logs del servidor**: Abiertos en la terminal cuando ejecutas `npm start`
- **Consola del navegador**: Abre F12 para ver errores del cliente

## 📄 Licencia

Libre para uso personal y comercial.

## 🚀 Mejoras Futuras

- [ ] Base de datos SQL (SQLite, MySQL)
- [ ] Autenticación de admin
- [ ] Importar eventos desde CSV/Excel
- [ ] Notificaciones push
- [ ] Exportar reporte de eventos
- [ ] Integración con Google Calendar
- [ ] Soporte para múltiples idiomas
- [ ] Tema oscuro automático

---

**Versión**: 1.0  
**Última actualización**: Marzo 2026  
**Optimizado para**: Televisores 4K y monitores grandes  
**Framework**: Express.js + Vanilla JS + FullCalendar
