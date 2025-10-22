# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.0.0] - 2024-10-20

### Añadido
- Cliente principal `WasapasoClient` con soporte completo de TypeScript
- Módulo de Sesiones con todas las operaciones:
  - Crear, listar, obtener, actualizar y eliminar sesiones
  - Iniciar y detener sesiones
  - Obtener código QR para autenticación
  - Solicitar código de emparejamiento
  - Esperar hasta que la sesión esté lista (`waitUntilReady`)
- Módulo de Mensajes con todas las operaciones:
  - Enviar mensajes de texto, imagen, video, audio y documentos
  - Listar mensajes con filtros avanzados
  - Marcar mensajes como leídos
  - Reaccionar a mensajes
  - Eliminar mensajes
  - Envío masivo con `sendBulkText`
  - Esperar confirmación de entrega (`waitUntilDelivered`)
- Soporte completo de tipos TypeScript
- Manejo de errores robusto con clase `WasapasoError`
- Sistema de reintentos automáticos para errores del servidor
- Detección y manejo de rate limits (429)
- Endpoints de health check y status
- Documentación completa en README.md
- 5 ejemplos de uso prácticos:
  - Uso básico
  - Envío de archivos multimedia
  - Envío masivo de mensajes
  - Servidor webhook
  - Monitoreo de mensajes
- Configuración para publicación en NPM
- Licencia MIT

### Características
- Autenticación mediante API Key (header X-API-Key)
- Configuración flexible del cliente (timeout, retries, baseURL)
- Soporte para webhooks personalizados
- Filtros avanzados para consulta de mensajes
- Métodos helper para operaciones comunes
- Source maps para debugging
- Declaraciones de tipos (.d.ts) generadas automáticamente

## [1.0.2] - 2025-10-22

### Añadido
- Suite completa de tests (69 tests en total)
  - 55 tests unitarios con cobertura completa
  - 14 tests de integración con API real
- Configuración de Jest con TypeScript
- Tests para WasapasoClient, Sessions y Messages modules
- Tests de manejo de errores y reintentos
- Documentación de testing en README

### Corregido
- Tipos de Session actualizados para ser compatibles con respuesta real de API
  - Soporte para campos `id` y `_id`
  - Soporte para `sessionName` y `wahaSessionName`
  - Campos opcionales para mejor compatibilidad
- Tipos más flexibles para webhook URL y metadata

### Mejorado
- Scripts de npm para ejecutar tests unitarios e integración por separado
- Archivo .gitignore actualizado para excluir archivos de test con API keys
- Manejo de errores mejorado en tests de integración

## [Unreleased]

### Planeado
- Sistema de caché para reducir llamadas API
- Soporte para más tipos de mensajes (polls, ubicación, contactos)
- Cliente de streaming para eventos en tiempo real
- Validación de parámetros mejorada
- Métricas y logging configurables
