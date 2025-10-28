# WhatsApp Web Clone

Un clon de WhatsApp Web desarrollado con HTML, CSS y JavaScript puro. Esta aplicación simula la experiencia de mensajería instantánea de WhatsApp con una interfaz similar y funcionalidades básicas, incluyendo un chat global persistente usando localStorage.

## ✨ Características Principales

### 💬 Mensajería
- Chat en tiempo real entre pestañas
- Chat global persistente usando localStorage
- Notificaciones de mensajes no leídos
- Indicadores de mensajes enviados/recibidos/leídos
- Soporte para emojis

### 📞 Llamadas
- Historial de llamadas entrantes, salientes y perdidas
- Duración de las llamadas
- Indicadores de estado

### 📢 Estados
- Visualización de estados de contactos
- Navegación entre estados
- Respuestas a estados

### 👤 Autenticación
- Inicio de sesión simple con nombre de usuario
- Estado en línea/desconectado

## 🚀 Estructura del Proyecto

```
ProgamaWhatss/
├── index.html          # Punto de entrada de la aplicación
├── css/
│   └── styles.css      # Estilos de la aplicación
├── js/
│   └── app.js          # Lógica principal de la aplicación
└── README.md           # Este archivo
```

## 🛠️ Instalación y Uso

1. Clona el repositorio o descarga los archivos
2. Abre `index.html` en tu navegador web
3. Ingresa tu nombre de usuario
4. ¡Comienza a chatear!

## 🔍 Características Técnicas

### Almacenamiento
- **Chat Global**: Persistencia de mensajes usando `localStorage`
- **Datos de Usuario**: Estado de conexión y preferencias
- **Límite de Mensajes**: Se conservan los últimos 100 mensajes en el chat global

### Comunicación en Tiempo Real
- Sincronización entre pestañas usando eventos de `localStorage`
- Actualización automática de mensajes cada 2 segundos

### Interfaz de Usuario
- Diseño responsivo que funciona en móviles y escritorio
- Transiciones y animaciones suaves
- Interfaz intuitiva similar a WhatsApp Web

## 🧪 Pruebas

### Probar el Chat Global
1. Abre la aplicación en dos navegadores diferentes (o en modo incógnito)
2. Inicia sesión con diferentes nombres de usuario
3. Envía mensajes desde una ventana y verifica que aparezcan en la otra

### Probar la Persistencia
1. Envía mensajes en el chat global
2. Actualiza la página o cierra y vuelve a abrir el navegador
3. Los mensajes deberían seguir estando disponibles

## 📱 Compatibilidad
- Navegadores modernos (Chrome, Firefox, Safari, Edge)
- Diseño responsivo para móviles y escritorio
- Soporte para pantallas táctiles

## 📝 Notas
- Los datos se almacenan localmente en el navegador
- El chat global es visible para todos los usuarios
- No se requiere configuración de servidor


---
*Última actualización: 27 de Octubre de 2025*
