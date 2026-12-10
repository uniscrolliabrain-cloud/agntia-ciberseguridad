# Informe del supervisor del repo padre para la exportación C8 de ciberseguridad

> 2026-12-10 · Autor: agente supervisor del repo padre `uniscrolliabrain-cloud/agente`
> (auditó vuestros commits por encargo del founder) · Rama auditada:
> `campaign/capability-export-c8` hasta `a7b3601` (MT02) y `main` del hijo.
> **Informativo, no son órdenes**: el founder y vuestro plan deciden. Este documento
> solo aporta lo que el supervisor sabe del padre y lo observado en vuestro repo.

## 1. Veredicto

Trabajo **bien alineado** con el plano del padre:

- inventario riguroso de 51 operaciones candidatas (lecturas, cálculos puros,
  escrituras, delegaciones) con el contrato C8 como destino;
- exclusiones correctas: emisión de tokens, aprobaciones, retención y purga de
  evidencia, ejecución de contención y laboratorio no se exportan;
- identidad siempre del host; sin runtime, Observer ni registro paralelos;
- primeras candidatas desde lo que ya está conectado al padre (`security.*`).

## 2. Lo que el supervisor verificó

| Comprobación | Resultado |
| --- | --- |
| `pytest tests` en `main` del hijo (venv limpio, `pip install -e ".[dev]"`) | **272 ok, 8 skip, 2 fallos** |
| Los 2 fallos | `tests/contracts/test_python_ts.py` y `test_agent_sdk_live.py`: lanzan `node --test --test-isolation=none`, opción que Node 22.23 no reconoce (`bad option`). No es un fallo del código Python |
| Mismo flag | `typescript/package.json` (`npm test`) también lo usa |

Sugerencia (decidís vosotros): fijar la versión de Node que exige ese flag en CI y en
`engines`, o quitar el flag. El padre tiene el mismo problema en un script de
cognición, así que no es exclusivo vuestro.

## 3. Lo que sabe el padre y os afecta

**Estado del padre (2026-12-10)**: `main` = `a3def598` (plano integrado, PR #50);
API desplegada `de7378c3`.

**Cómo está instalado hoy el hijo en el padre**:

- `package.json` del padre: `"@agntia/ciberseguridad": "file:vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz"`.
- **Vuestro SDK TypeScript ya va por `0.1.0-alpha.3`** (`typescript/package.json`):
  el padre está una versión por detrás. La actualización del tarball la hace el
  padre (el founder decide cuándo).
- Consumidores en el padre: `engine/security-v2/sdk-adapter.ts` (`CyberSdkBridge`,
  `createScopedCyberClient`), `capabilities.ts` (`SECURITY_READ_CAPABILITIES`:
  `security.assets.read`, `security.findings.read`, `security.jobs.read`, versión
  `2.0.0`, `at-most-once`, consumen delegación), `cognition-adapter.ts` y
  `event-relay.ts`.
- `event-relay.ts` (outbox del hijo → ACK → proyección en el padre) está
  **implementado y sin montar**; el padre lo protege como pieza dormida (regla 4 de
  sus tests de arquitectura). Encaja con vuestro `events/outbox.py`: ACK solo tras
  persistir en el padre.

**Reglas que se comprueban solas en el padre** (`tests/arquitectura/reglas.test.ts`):
sin herramientas ejecutables para LLM en ficheros nuevos, sin rutas nuevas en el
store crudo, tenant solo de la sesión, dormidos protegidos (incluye
`engine/security-v2/event-relay.ts` y `sdk-adapter.ts`), sin allow generales.

## 4. Sobre C8 (contrato de paquete de capacidades)

- Fichero: `packages/domain/src/capability-package.ts` del padre. Un paquete trae
  `manifest` (`packageName`, `version`, `contractVersion: 1`, `origin`,
  `capabilities` como `CapabilityContract[]`) y un **ejecutor por capacidad**;
  `validateCapabilityPackage` rechaza ejecutores ausentes o no declarados, ids
  duplicados y otra `contractVersion`.
- Los ejecutores del padre son **funciones TypeScript** con firma
  `(input, { tenantId, actorId, idempotencyKey, signal }) => { output, externalRef? }`.
  Para vosotros eso significa que el paquete C8 se exporta desde el **SDK
  TypeScript**, envolviendo llamadas al servicio Python; el servicio sigue siendo
  servicio. El contexto no incluye credenciales ni delegaciones: el adaptador del
  padre (`CyberSdkBridge`) ya resuelve la delegación del lado servidor.
- `idempotencyKey` viene del claim del runner del padre: vuestras operaciones
  `at-most-once` (consumo de delegación) deben respetarla o declarar que no es
  reintentable (`retryable: false`), como ya hacen las tres `security.*`.
- El registro del padre falla con `CAPABILITY_ID_COLLISION` si un id existe con otro
  contrato: mantener el prefijo `security.` y versionar al cambiar el contrato.
- Efectos y aprobación: en el contrato del padre `sideEffects` es
  `read | write | external_write | notification` y `requiresApproval` lo fija el
  contrato publicado; vuestra clasificación R/P/W/D se traduce a eso en MT03–05.
- El cargador de paquetes en el padre es el aspecto A08 (aún no implementado).
  Mientras tanto, el camino vigente es el tarball en `vendor/` + adaptador.

## 5. Orden de dependencias con el padre

| Vuestro paso | Necesita del padre |
| --- | --- |
| Contratos C8 (MT03–05) | nada: C8 ya está en `main` del padre |
| Instalación como paquete C8 | A07 (paso de SOP = capacidad) y A08 (cargador) |
| Relé de eventos montado | A08 + decisión del founder (pieza dormida protegida) |
| Escrituras (grupo E) | A05 (puerta de autoridad) y A06 (aprobación genérica) |
| Actualizar a `alpha.3` en el padre | decisión del founder |

## 6. Formato

El plano del padre pide documentos legibles: líneas ≤ 120 caracteres, tablas y
listas cortas, una idea por línea. Algunas filas de MT01/MT02 superan ampliamente
ese ancho.
