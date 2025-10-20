# Guía de Publicación del SDK en NPM

Este documento explica cómo publicar el SDK de Wasapaso en NPM.

## Pre-requisitos

1. Tener una cuenta en [npmjs.com](https://www.npmjs.com/)
2. Tener acceso de publicación al paquete `@wasapaso/sdk`
3. Node.js y npm instalados

## Pasos para Publicar

### 1. Verificar que todo esté en orden

Antes de publicar, asegúrate de que:

```bash
# El proyecto compila sin errores
npm run build

# Las dependencias están instaladas
npm install

# Verificar que no hay errores en el código
npm test  # (cuando agregues tests)
```

### 2. Actualizar la versión

Edita el archivo `package.json` y actualiza el número de versión según [Semantic Versioning](https://semver.org/):

- **MAJOR** (1.x.x): Cambios incompatibles con versiones anteriores
- **MINOR** (x.1.x): Nueva funcionalidad compatible con versiones anteriores
- **PATCH** (x.x.1): Correcciones de bugs compatibles con versiones anteriores

O usa npm para incrementar automáticamente:

```bash
# Incrementar PATCH (1.0.0 -> 1.0.1)
npm version patch

# Incrementar MINOR (1.0.0 -> 1.1.0)
npm version minor

# Incrementar MAJOR (1.0.0 -> 2.0.0)
npm version major
```

### 3. Login en NPM

Si no has iniciado sesión, hazlo con:

```bash
npm login
```

Ingresa tu usuario, contraseña y email de NPM.

### 4. Publicar en NPM

```bash
# Publicar el paquete (la primera vez necesitas --access public)
npm publish --access public

# Para publicaciones subsecuentes
npm publish
```

### 5. Verificar la publicación

Visita tu paquete en NPM:
- https://www.npmjs.com/package/@wasapaso/sdk

O prueba instalarlo:

```bash
npm install @wasapaso/sdk
```

## Publicación de Versiones Beta

Para publicar una versión beta o de prueba:

```bash
# Actualizar a versión beta
npm version 1.1.0-beta.0

# Publicar con tag beta
npm publish --tag beta

# Los usuarios pueden instalarlo con:
# npm install @wasapaso/sdk@beta
```

## Despublicar (Solo en caso de emergencia)

Si necesitas despublicar una versión por error crítico:

```bash
# Despublicar una versión específica
npm unpublish @wasapaso/sdk@1.0.0

# NOTA: Solo puedes despublicar dentro de las primeras 72 horas
# y solo si nadie más depende del paquete
```

## Checklist antes de publicar

- [ ] Código compilado sin errores (`npm run build`)
- [ ] README actualizado con nueva funcionalidad
- [ ] Versión incrementada en package.json
- [ ] CHANGELOG actualizado (si aplica)
- [ ] Tests pasando (cuando se implementen)
- [ ] Ejemplos funcionando
- [ ] Documentación actualizada

## Automatización con GitHub Actions (Futuro)

Puedes crear un workflow de GitHub Actions para automatizar la publicación:

```yaml
# .github/workflows/publish.yml
name: Publish to NPM

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## Soporte

Para preguntas sobre publicación, contacta al equipo de desarrollo de Wasapaso.
