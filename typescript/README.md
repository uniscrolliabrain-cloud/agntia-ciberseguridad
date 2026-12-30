# @agntia/ciberseguridad

Server-only SDK for the synthetic pilot. Node24 is the verified CI target. No browser credential, generic proxy or agent approval tool. A trusted host resolver must authorize tenant/identity and issue single-use delegated reads. See [integration proposal](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/blob/feat/cyber-phases-41-42/docs/integration/PATCHSET-AGENTE.md) in the source repository; it has not been applied to `/agente`.

The package is private and UNLICENSED pending the owner's license decision. `npm pack` prepares a test artifact; it does not publish to npm or authorize commercial distribution.

## Artefacto reproducible

`npm run pack:deterministic` genera `.pack/agntia-ciberseguridad-<version>.tgz`
con cabeceras tar y gzip normalizadas: dos ejecuciones producen el mismo SHA256.
`PROVENANCE.json` fija el digest del contenido empaquetado (`dist`, `README.md`,
`package.json`) y viaja dentro del artefacto. Tras cambiar el SDK hay que ejecutar
`npm run provenance:write` y revisar el diff; el CI ejecuta `npm run provenance:check`.
El SHA del tarball crudo de `npm pack` no es estable y no se usa como identidad.

Desde `0.1.0-alpha.2`, `client.ackOutbox(eventId, {consumer_id, content_hash})`
confirma una entrega del outbox existente. El consumidor debe persistir su efecto
local antes del ACK. El principal necesita `events.ack`; el método no se ofrece a
herramientas del modelo. No se reintenta automáticamente un POST incierto; el
backend puede reconciliar repitiendo explícitamente el mismo ID/consumer/hash.

Desde `0.1.0-alpha.3` el SDK cubre el alta gobernada completa sin transporte
genérico: `createManifest`, `approveManifest`, `issueDelegation` y
`revokeDelegation`, además de `governedRead`. El manifiesto y la delegación los
emite un principal humano con `agents.manage`/`agents.delegate`; el token de un
uso se entrega al cliente del agente, que solo puede ejecutar lecturas nominadas.
La delegación caduca como máximo en cinco minutos y se consume en el primer uso.
Ninguno de estos métodos se expone como herramienta de modelo ni como ruta del
BFF Hono.

Desde `0.1.0-alpha.6` la factoría `@agntia/ciberseguridad/capability-package`
expone 22 capacidades C8: las 10 anteriores más escaneos (`secrets`,
`dependencies`, `source`, `container` sobre el puerto de auditoría existente),
lectura de evidencia y métricas, propuesta de notas, alta de activos, línea
temporal de incidente, revisión de privacidad, preparación de brecha y triaje
de hallazgos. Todas usan entrada cerrada, puertos tipados deny-by-default y
salida validada; ninguna aprueba, ejecuta acciones externas ni amplía permisos.
El SDK añade los métodos de cliente correspondientes (`evidence`, `operations`,
`proposeNote`, `registerAsset`, `privacyRequest`, `prepareBreach`,
`proposeReview`) y mantiene la exportación `./code-projections`.

Desde `0.1.0-alpha.7` la factoría expone 32 capacidades C8: las 22 anteriores
más lecturas de activo, grant, manifiesto de snapshot verificado, historial de
hallazgo, informe, integridad local de auditoría, presupuesto, catálogo de
fuentes legales fechadas y manifiestos de agente, además de la solicitud de
cancelación de job (`security.job.cancel`, con aprobación). Todas reutilizan
rutas y permisos existentes del middleware; el catálogo legal se lee como dato
informativo, sin evaluación de cumplimiento. El SDK añade `asset`, `grant`,
`snapshot`, `findingHistory`, `auditIntegrity`, `governanceSources` y
`agentManifests`, y reutiliza `report`, `budget` y `cancelJob`.

Desde `0.1.0-alpha.8` la factoría expone 38 capacidades C8: las 32 anteriores
más el pentester estático autónomo (`security.pentest.plan`,
`security.pentest.submit`, `security.pentest.status.read`,
`security.pentest.retest`, `security.pentest.notebook.read` y
`security.pentest.decide`). El plan es de solo lectura; submit y retest encolan
jobs con la clave de idempotencia del host y requieren aprobación; status
devuelve hipótesis de validación y nunca explotación confirmada
(`confirmed_exploitable: 0`); notebook y decide forman la frontera cerrada para
un LLM sin guardrails: el modelo propone una acción, el servidor valida contra
su estado y el host ejecuta. El SDK añade `pentestPlan`, `pentestSubmitNext`,
`pentestStatus`, `pentestRetest`, `pentestNotebook` y `pentestDecide`. Ninguna
capacidad ejecuta explotación ni pruebas activas.

Desde `0.1.0-alpha.9` la factoría incorporó la validación ofensiva controlada en
laboratorio autorizado (2 capacidades, 40 en total): un analista propone sobre
una hipótesis vigente, otro humano revisa con evidencia revisada y solo un
humano autorizado ejecuta sondas puras sobre el snapshot sintético.

Desde `0.1.0-alpha.10` la factoría expone 45 capacidades C8: añade el catálogo
de técnicas adversariales sintéticas (`security.pentest.attack.catalog.read`),
la ejecución de escenarios de laboratorio con aprobación humana
(`security.pentest.lab.run.propose` y `security.pentest.lab.run.execute`), la
cobertura parcial e impacto (`security.pentest.coverage.read`) y la memoria
canónica de decisiones del planificador (`security.pentest.decision.record`).
El SDK añade `pentestAttackCatalog`, `pentestLabRunPropose`,
`pentestLabRunExecute`, `pentestCoverage` y `pentestDecisionRecord`. Las sondas
son puras, sin red externa, sin credenciales reales, sin ejecutar código del
activo y sin exploits; los resultados quedan en `synthetic_lab_only` y nunca
confirman explotación en producción.
