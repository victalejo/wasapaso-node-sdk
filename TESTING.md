# Testing Guide - Wasapaso Node.js SDK

Este documento describe cómo ejecutar y desarrollar tests para el SDK de Wasapaso.

## Resumen

El SDK incluye una suite completa de tests:
- **55 tests unitarios** - Tests aislados que usan mocks HTTP (no requieren API key)
- **14 tests de integración** - Tests que usan la API real (requieren API key válida)
- **Total: 69 tests** con cobertura de todas las funcionalidades principales

## Requisitos

```bash
npm install
```

Las dependencias de testing se instalan automáticamente:
- `jest` - Framework de testing
- `ts-jest` - Soporte de TypeScript para Jest
- `@types/jest` - Tipos de TypeScript para Jest
- `nock` - Mock de peticiones HTTP para tests unitarios
- `dotenv` - Manejo de variables de entorno

## Ejecutar Tests

### Todos los tests
```bash
npm test
```

### Solo tests unitarios (rápidos, no requieren API)
```bash
npm run test:unit
```

### Solo tests de integración (requieren API key)
```bash
npm run test:integration
```

### Tests con cobertura de código
```bash
npm run test:coverage
```

### Tests en modo watch (útil durante desarrollo)
```bash
npm run test:watch
```

## Configuración para Tests de Integración

Los tests de integración requieren una API key válida de Wasapaso.

1. Crea un archivo `.env.test` en la raíz del proyecto:
```bash
# .env.test
WASAPASO_API_KEY=wsk_your_api_key_here
WASAPASO_API_URL=https://api.wasapaso.com
```

2. **IMPORTANTE:** El archivo `.env.test` está en `.gitignore` para proteger tu API key. Nunca lo subas al repositorio.

3. Ejecuta los tests de integración:
```bash
npm run test:integration
```

## Estructura de Tests

```
sdk-node/
├── __tests__/
│   ├── setup.ts                    # Configuración de Jest
│   ├── WasapasoClient.test.ts      # Tests del cliente principal
│   ├── Sessions.test.ts            # Tests del módulo Sessions
│   ├── Messages.test.ts            # Tests del módulo Messages
│   └── integration/
│       └── api.test.ts             # Tests de integración con API real
├── jest.config.js                  # Configuración de Jest
└── .env.test                       # Variables de entorno (no versionado)
```

## Tests Unitarios

Los tests unitarios usan `nock` para mockear las respuestas HTTP, por lo que no requieren conexión a la API real.

### Ejemplo de test unitario:

```typescript
it('should create a new session', async () => {
  nock(BASE_URL)
    .post('/api/v1/sessions', {
      name: 'New Session',
      webhookUrl: 'https://example.com/webhook'
    })
    .reply(200, {
      success: true,
      data: mockSession
    });

  const session = await client.sessions.create({
    name: 'New Session',
    webhookUrl: 'https://example.com/webhook'
  });

  expect(session).toEqual(mockSession);
});
```

## Tests de Integración

Los tests de integración hacen llamadas reales a la API de Wasapaso.

### Características:
- Crean una sesión de prueba real
- Prueban todas las operaciones CRUD
- Limpian automáticamente los recursos creados (cleanup)
- Incluyen timeouts apropiados para operaciones largas

### Ejemplo de test de integración:

```typescript
it('should create a new test session', async () => {
  const session = await client.sessions.create({
    name: `Test Session - ${new Date().toISOString()}`,
    metadata: {
      test: true,
      createdBy: 'integration-test'
    }
  });

  expect(session).toBeDefined();
  expect(session.id || session._id).toBeDefined();
  expect(session.status).toBeDefined();
}, 15000); // 15s timeout
```

## Cobertura de Tests

Para generar un reporte de cobertura de código:

```bash
npm run test:coverage
```

Esto generará:
- Reporte en la terminal
- Reporte HTML en `coverage/lcov-report/index.html`
- Archivo LCOV en `coverage/lcov.info`

## Agregar Nuevos Tests

### 1. Para tests unitarios:

Crea un nuevo archivo en `__tests__/` o añade a uno existente:

```typescript
import nock from 'nock';
import { WasapasoClient } from '../src/WasapasoClient';

describe('Mi nuevo módulo', () => {
  let client: WasapasoClient;

  beforeEach(() => {
    nock.cleanAll();
    client = new WasapasoClient({ apiKey: 'test_key' });
  });

  it('should do something', async () => {
    nock('https://api.wasapaso.com')
      .get('/api/v1/endpoint')
      .reply(200, { success: true });

    // Tu test aquí
  });
});
```

### 2. Para tests de integración:

Añade tests en `__tests__/integration/api.test.ts`:

```typescript
it('should test new feature', async () => {
  // Usa el cliente real configurado en beforeAll()
  const result = await client.someMethod();
  expect(result).toBeDefined();
}, 15000); // Añade timeout si es necesario
```

## Solución de Problemas

### Error: "WASAPASO_API_KEY not found"
- Asegúrate de crear el archivo `.env.test` con tu API key
- Verifica que el archivo esté en la raíz del proyecto `sdk-node/`

### Tests de integración fallan con timeout
- Aumenta el timeout del test (tercer parámetro de `it()`)
- Verifica tu conexión a internet
- Verifica que tu API key sea válida

### Error: "Nock: No match for request"
- En tests unitarios, asegúrate de que el mock de nock coincida exactamente con la petición
- Verifica la URL, método HTTP, headers y body

### Tests pasan localmente pero fallan en CI
- Asegúrate de configurar las variables de entorno en tu CI
- Los tests de integración requieren una API key válida en CI

## Mejores Prácticas

1. **Tests unitarios primero**: Escribe tests unitarios para toda la lógica de negocio
2. **Tests de integración para flujos críticos**: Usa tests de integración para validar flujos completos
3. **Cleanup**: Siempre limpia los recursos creados en tests de integración
4. **Timeouts apropiados**: Ajusta los timeouts según la operación (default: 10s)
5. **Mensajes descriptivos**: Usa descripciones claras en los tests
6. **Aislamiento**: Cada test debe ser independiente de los demás

## Ejecutar Tests en CI/CD

Para GitHub Actions, agrega tu API key como secret:

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm run test:unit
      - name: Integration Tests
        run: npm run test:integration
        env:
          WASAPASO_API_KEY: ${{ secrets.WASAPASO_API_KEY }}
```

## Contacto

Si encuentras algún problema con los tests, por favor abre un issue en:
https://github.com/victalejo/wasapaso-node-sdk/issues
