# Mini auditoría y campaña de instalación — agntia-ciberseguridad
Fecha 2026-12-03. Auditoría documental inicial; sin tests ni despliegues ejecutados.

## Evidencia preliminar
Python middleware, 196 tests y 84 rutas declaradas; production_enabled=false. Contrastar con código real y SHA antes de afirmar certificación.

## Brecha específica
Auditar pyproject/paquete, construir bridge HTTP seguro, certificar aislamiento y mantener efectos deshabilitados.

## Patchsets de la campaña en ESTE repositorio
- P0 AUDIT: inventariar árbol, ramas exclusivas, package manifests, SDK, API, tests, CI, dependencias, contratos, secretos y proveedores. Leer agente SOLO en modo lectura. Registrar SHAs, archivos y hunks concretos.
- P1 MANIFEST: declarar dominios, ontología, capacidades, SOPs y estados DECLARED/INSTALLED/CONNECTED/VERIFIED/ENABLED; lo no probado permanece deshabilitado.
- P2 INSTALL: reparar o crear paquete/SDK/adaptador consumible e instalador idempotente con dry-run, healthcheck y rollback, sin modificar el padre.
- P3 CONNECT: matriz por capacidad Composio/MCP/API directa, scopes, cuentas manuales, secretos y pruebas; integraciones opt-in sin credenciales en git.
- P4 CERT: build/typecheck/tests, instalación en consumidor temporal, aislamiento multitenant, autorización fail-closed, simulación separada de efectos reales, GO/NO_GO y evidencia.

## Prompt Codex
Trabaja SOLO en agntia-ciberseguridad. Antes de programar audita ramas y código real, evita duplicaciones y enumera hunks/patchsets con rutas. Ejecuta únicamente cambios locales seguros, sin desplegar ni habilitar efectos reales. El kernel, identidad, runtime, autorizaciones y auditoría siguen siendo autoridad de agente; nunca lo edites. Si hace falta cambiar agente, documenta contrato mínimo y bloqueo. Entrega instrucciones exactas para instalar, verificar y revertir.

## Macroturno de código · 2026-12-03

- Base inspeccionada: `5b89e624051d04f7416b4b1b4c8d673ea5bff402`.
- Paquete declarativo: `@agntia-install/agntia-ciberseguridad`, en `integration/agente-module`. Expone el manifiesto y calcula huellas de artefactos previamente construidos. El host conserva registro, identidad, permisos, auditoría y ejecución.
- Fuentes reutilizadas: `agntia_ciberseguridad/install.py`, `agntia_ciberseguridad/host_bridge.py`, `typescript/package.json`.
- Estado: DECLARED. Pendientes las pruebas en consumidor aislado, la certificación y la decisión GO/NO_GO.
- Pendiente de integración: Reutilizar el manifiesto nativo y la verificación de procedencia del repositorio para el SDK defensivo. Mantener la ejecución de jobs fuera de la integración declarada.

### Conectores y acciones manuales

- **Inventario defensivo**. Proveedor, cuenta, scopes, permisos, secretos y prueba controlada se deben fijar con el operador tras elegir el adaptador. Estado DECLARED. Sin credenciales configuradas.

### Empaquetado y rollback

Construir el paquete declarativo con `npm pack ./integration/agente-module --ignore-scripts`. En el macroturno de verificación, instalar el tarball en un consumidor temporal e importar `@agntia-install/agntia-ciberseguridad`. Para revertir el ensayo, quitar la dependencia y restaurar el lockfile desde el punto de partida del consumidor. Los artefactos de servicio usan sus mecanismos nativos. La huella SHA-256 identifica bytes y requiere cotejo con procedencia fiable antes de instalar.

## Macroturno de verificación · 2026-12-03

- **GO condicionado.** SDK defensivo: 10 pruebas pasaron y 2 se omitieron en la suite TS, empaquetado determinista e importación aprobados. Wheel instalado y contrato Python/TS local aprobado.
- Base de campaña en GitHub: `4882c5923fd36c1b443c43312869d922660e2e2b`.
- Evidencia común: Empaquetado npm del módulo declarativo, instalación offline en un consumidor temporal, importación ESM, estados deshabilitados, huellas reproducibles con ficheros sintéticos, rechazo de entradas inválidas y retirada del paquete comprobados.
- Pendiente: Integrar solo la superficie defensiva revisada. Validar autoridad, aislamiento y procedencia en el host. Sin ejecución autónoma de operaciones.
- La calificación corresponde al alcance indicado. La integración con el registro y las autorizaciones de agente queda pendiente. Sin cambios de estado en el host, conectores reales ni despliegue.
