# Freebuff — Avance de campaña 2026-12-28

Fecha: 2026-12-28.
Rama: `campaign/freebuff-avance-20261228` (creada desde `207ab68` = `main` congelado `d9e1015` + `campaign/cyber-c8`).
Repositorio hijo: `uniscrolliabrain-cloud/agntia-ciberseguridad`.
Repositorio padre `uniscrolliabrain-cloud/agente`: **solo lectura, sin checkout y sin cambios**. No se hizo push, merge, deploy ni apertura de PR; `main` permanece en `d9e10155175ef56e6bbc7aba0d6ce1c632b2d0ff`.

Este documento resume la reconciliación de ramas y la ampliación del paquete C8 a `0.1.0-alpha.6`. **No se ejecutaron suites de tests ni CI** en esta campaña; el owner las ejecuta después. Solo se ejecutaron build/typecheck y comprobaciones de empaquetado y procedencia.

## 1. Reconciliación de ramas (commits de merge)

| Commit | Rama integrada | Resultado / conflicto |
|---|---|---|
| `207ab68` | Base: `main` + `campaign/cyber-c8` | Punto de partida pedido; 10 capacidades C8 y artefacto alpha.5 |
| `c52a251` | `production-closure-mt04` | Merge con conflicto en `scripts/verify_lab.ps1`; resuelto a mano conservando `exit 0` y `$global:LASTEXITCODE = 0` con comentarios de ambos lados. Aporta hardening de snapshots, `offline_database`, `sbom`, normalización de findings y docs de cierre |
| `dbbd5f8` | `capability-export-c8` | Sin conflictos; docs post-MT10 e `integration/capability-export-c8` |
| `0c69773` | `dogfooding-02` | Sin conflictos; verificación de digest externo en `verify-consumer.mjs` y composición host |
| `78ad335` | `procedural-convergence` | Merge de `procedural.py`, catálogo y guard; añade `tests/unit/test_procedural.py` y `docs/convergence/*` |
| `f81f21c` | `code-c04` | Conflicto en `typescript/package.json` resuelto conservando exports `config-evaluation` y `capability-package` y añadiendo `code-projections`; aporta proyecciones de solo lectura CODE, `correlationId` y validación de `risk` |
| `afb961f4d57bd2cd02b734579b1078b94eadaacd` | Implementación alpha.6 | Paquete C8 ampliado a 22 capacidades, métodos SDK, allowlist host y artefacto determinista |

## 2. Cambios de implementación alpha.6

| Archivo | Cambio |
|---|---|
| `typescript/src/capability-package.ts` | `PACKAGE_VERSION = 0.1.0-alpha.6`; 22 capacidades (10 previas + 12 nuevas); nuevos puertos tipados opcionales que fallan cerrado con `SECURITY_HOST_PORT_UNAVAILABLE`; entrada cerrada, validación de contexto/tenant/actor y salida tipada; ninguna capacidad aprueba ni ejecuta acciones externas |
| `typescript/src/client.ts` | Métodos nuevos con validación cerrada: `evidence(id)`, `operations()`, `proposeNote(input)`, `registerAsset(input)`, `privacyRequest(input)`, `prepareBreach(input)`, `proposeReview(input)`; reutilizan `#request` y los errores existentes |
| `agntia_ciberseguridad/host_bridge.py` | `_HOST_CAPABILITIES` ampliado de 10 a 22 IDs C8 → permiso hijo; se conserva `resolve_host_capability` como adaptador puro sin identidad propia |
| `typescript/package.json`, `typescript/package-lock.json` | Versión `0.1.0-alpha.6` |
| `typescript/PROVENANCE.json` | Regenerado; content digest `d6d3c04cdf875dee6133cfce5495f5070096b2b8c0be14f956cab297ff066c99` |
| `typescript/test/capability-package.test.mjs` | Expectativa existente actualizada a versión alpha.6 y 22 capacidades (no se añadieron casos nuevos) |
| `typescript/scripts/verify-consumer.mjs` | Expectativa actualizada a alpha.6/22 y dos aserciones negativas de fallo sin puerto para `security.scan.secrets` y `security.metrics.read` |
| `typescript/README.md` | Documentadas versión, capacidades y métodos nuevos |
| `downloads/agntia-ciberseguridad-0.1.0-alpha.6.*` | Tarball, manifiesto de instalación y SHA256 nuevos; se conserva alpha.5 |

### Capacidades nuevas (12)

| ID C8 | Ruta hija reutilizada | Permiso hijo en allowlist | Puerto host | Aprobación / idempotencia | Efecto |
|---|---|---|---|---|---|
| `security.scan.secrets` | `POST audits` con `tool=gitleaks` fijo | `jobs.submit` | `auditSubmit` | sí / idempotente con `Idempotency-Key` del host | job durable, coste 0 |
| `security.scan.dependencies` | `POST audits` con `tool=osv` fijo | `jobs.submit` | `auditSubmit` | sí / idempotente con `Idempotency-Key` del host | job durable, coste 0 |
| `security.scan.source` | `POST audits` con `tool=semgrep` fijo | `jobs.submit` | `auditSubmit` | sí / idempotente con `Idempotency-Key` del host | job durable, coste 0 |
| `security.scan.container` | `POST audits` con `tool=trivy` fijo | `jobs.submit` | `auditSubmit` | sí / idempotente con `Idempotency-Key` del host | job durable, coste 0 |
| `security.evidence.read` | `GET evidence/{id}` | `evidence.read` | `evidenceRead` | no / idempotente | solo metadatos minimizados; sin contenido original |
| `security.metrics.read` | `GET operations` | `jobs.read` | `metricsRead` | no / idempotente | resumen acotado; sin logs ni secretos |
| `security.notes.propose` | `POST agent/effects/proposals` | `notes.propose` | `notesPropose` | sí / `at-most-once` | propuesta local; `external_effect=false` |
| `security.assets.register` | `POST assets` | `assets.register` | `assetRegister` | sí / `at-most-once` | alta de activo preconfigurado; sin target libre |
| `security.incident.timeline.read` | `GET governance/records/{id}` | `governance.read` | `incidentTimelineRead` | no / idempotente | lectura de caso `incident`; sin contención |
| `security.privacy.review` | `POST privacy/requests` | `privacy.propose` | `privacyReview` | sí / `at-most-once` | solicitud propuesta; `execution_status=not_executed` |
| `security.privacy.breach.prepare` | `POST privacy/breaches` | `privacy.propose` | `privacyBreachPrepare` | sí / `at-most-once` | brecha propuesta; `notification_sent=false` |
| `security.findings.triage` | `POST reviews/proposals` | `reviews.propose` | `findingsTriage` | sí / `at-most-once` | propuesta de revisión; admite las 7 acciones nativas, sin aprobar |

Las 10 capacidades anteriores se conservan sin cambios de ID ni de contrato: `security.assets.read`, `security.findings.read`, `security.jobs.read`, `security.configuration.evaluate`, `security.audit.preview`, `security.audit.submit`, `security.fraud.message.evaluate`, `security.incident.open`, `security.remediation.propose`, `security.report.generate`.

## 3. Evidencia ejecutada (sin suites de tests)

| Comprobación | Comando | Resultado real |
|---|---|---|
| Build/typecheck SDK | `cd typescript && npm run build` | exit 0 |
| Procedencia | `cd typescript && npm run provenance:check` | PASS; content digest `d6d3c04cdf875dee6133cfce5495f5070096b2b8c0be14f956cab297ff066c99` |
| Consumidor limpio sobre tarball | `node typescript/scripts/verify-consumer.mjs downloads/agntia-ciberseguridad-0.1.0-alpha.6.tgz a3bd9c485180ca1b23956dda62f7de5a0f9ba4dfd3f5e1c1389d9e5cb3ed53eb` | `{"consumer":"PASS","externalDigestVerified":true,...}`; exit 0 |
| Manifiesto de instalación | `python3 scripts/install_manifest.py check --manifest downloads/agntia-ciberseguridad-0.1.0-alpha.6.install-manifest.json` | PASS; digest `a3bd9c485180ca1b23956dda62f7de5a0f9ba4dfd3f5e1c1389d9e5cb3ed53eb`; 4 capacidades de instalación |
| Verificación de artefacto | `python3 scripts/verify_artifact.py --artifact downloads/agntia-ciberseguridad-0.1.0-alpha.6.tgz --manifest downloads/agntia-ciberseguridad-0.1.0-alpha.6.install-manifest.json` | `artifact_verification: PASS`; todos los checks `true` |
| Sintaxis Python | `python3 -m py_compile agntia_ciberseguridad/host_bridge.py agntia_ciberseguridad/procedural.py` | OK |
| Smoke de factoría compilada | import de `typescript/dist/capability-package.js` | versión `0.1.0-alpha.6`, 22 capacidades, IDs de manifiesto = ejecutores |

Artefacto: `downloads/agntia-ciberseguridad-0.1.0-alpha.6.tgz`, 29045 bytes, SHA256 `a3bd9c485180ca1b23956dda62f7de5a0f9ba4dfd3f5e1c1389d9e5cb3ed53eb`. El manifiesto fija `source_sha = afb961f4d57bd2cd02b734579b1078b94eadaacd`.

## 4. Qué queda por probar (owner)

- Suites completas Python y SDK en la rama, incluidas las fusionadas de `production-closure-mt04`, `dogfooding-02`, `procedural-convergence` y `code-c04`.
- Casos nuevos de las 12 capacidades: entradas cerradas, salida malformada, tenant/actor distinto, fallo sin puerto, revocación, timeout y replay; el paquete compila pero no tiene tests dedicados nuevos.
- Integración real de cada puerto del padre con las rutas del hijo (`POST audits`, `POST assets`, `POST agent/effects/proposals`, `POST privacy/requests`, `POST privacy/breaches`, `POST reviews/proposals`, `GET evidence/{id}`, `GET operations`, `GET governance/records/{id}`) y verificación de que la aprobación humana y la delegación de un uso se aplican extremo a extremo.
- `resolve_host_capability` para los 12 IDs nuevos: identidad presente/ausente, actor distinto y permiso hijo insuficiente.
- CI/workflow: `runtime.yml` solo tiene pasos C8 especiales para ramas `campaign/capability-export-c8` y `campaign/production-closure-mt*`; esta rama no los dispara. No se tocó el workflow.

## 5. Bloqueos que permanecen

- **Integración en `agente`**: sin checkout/permiso; registro C8 real, puertos confiables, bootstrap, event-relay/cognition, SOPs y E2E siguen en el padre.
- **Evaluación de cumplimiento legal**: catálogo `legal_sources.json` con `review_valid_until: 2026-12-10` vencido; no se expone `security.compliance.evaluate` sin revisión humana y fuentes fechadas.
- **SBOM**: no existe ruta API que exponga el SBOM o el resultado de job; no se duplica motor ni se inventa endpoint.
- **Laboratorio**: `adversarial_lab` sigue fuera del middleware; no se importa.
- **Planes de incidente/recuperación**: `recovery.py` es función Python lab-only sin ruta HTTP; no se expone `security.incident.plan` ni `security.recovery.plan`.
- **Gates de aceptación**: revisión independiente, aceptación del owner, licencia/DPA y `production_enabled=false` siguen pendientes.

## 6. Ampliación alpha.7 (32 capacidades)

Commit de implementación: `1c6213395075a37a1066a7eb9700d75a6bf1ece8`.
Paquete `0.1.0-alpha.7` con 10 capacidades nuevas, todas sobre rutas, permisos y motores existentes; sin endpoints nuevos, sin cambios de esquema y sin acciones externas.

| ID C8 | Ruta hija reutilizada | Permiso hijo | Puerto host | Aprobación / idempotencia |
|---|---|---|---|---|
| `security.asset.read` | `GET assets/{id}` | `assets.read` | `assetRead` | no / idempotente |
| `security.grant.read` | `GET grants/{id}` | `grants.read` | `grantRead` | no / idempotente |
| `security.snapshot.read` | `GET snapshots/{id}` (manifiesto verificado) | `assets.read` | `snapshotRead` | no / idempotente |
| `security.findings.history.read` | `GET findings/{id}/history` | `findings.read` | `findingHistoryRead` | no / idempotente |
| `security.report.read` | `GET reports/{id}` | `reports.read` | `reportRead` | no / idempotente |
| `security.audit.integrity.read` | `GET audit/integrity` | `audit.read` | `integrityRead` | no / idempotente |
| `security.budget.read` | `GET budget` | `budget.read` | `budgetRead` | no / idempotente |
| `security.governance.sources.read` | `GET governance/sources` | `governance.read` | `governanceSourcesRead` | no / idempotente |
| `security.agent.manifests.read` | `GET agents` | `agents.read` | `agentManifestsRead` | no / idempotente |
| `security.job.cancel` | `POST jobs/{id}/cancel` | `jobs.cancel` | `jobCancel` | sí / `at-most-once` |

- `typescript/src/capability-package.ts`: 32 capacidades; entrada cerrada, puertos tipados con fallo cerrado (`SECURITY_HOST_PORT_UNAVAILABLE`) y validación de salida (identidad, tenant, hashes, estados y números). `security.governance.sources.read` solo devuelve el catálogo fechado (`legal_certification=false`); no evalúa cumplimiento ni oculta la caducidad de `review_valid_until`.
- `typescript/src/client.ts`: métodos `asset`, `grant`, `snapshot`, `findingHistory`, `auditIntegrity`, `governanceSources`, `agentManifests`; se reutilizan `report`, `budget` y `cancelJob`.
- `agntia_ciberseguridad/host_bridge.py`: allowlist ampliada a 32 IDs C8.
- `typescript/package.json`, `package-lock.json`, `PROVENANCE.json`, `README.md`, test existente y `verify-consumer.mjs` actualizados a alpha.7 / 32 capacidades; sin casos de test nuevos.

Evidencia ejecutada (sin suites de tests ni CI):

| Comprobación | Resultado |
|---|---|
| `cd typescript && npm run build` | exit 0 |
| `npm run provenance:check` | PASS; content digest `d109a9bb7eed03d0f86ab8bfaff878228d71773be57cfdb1cab8dc1eac36df9b` |
| `npm run pack:deterministic -- --out ../downloads` (dos veces) | mismo SHA256 `1728a19058403ca2fc16f2daa0751f5f7d24ab195c20c610320ecbcd423e597f`; 33686 bytes |
| `node typescript/scripts/verify-consumer.mjs downloads/agntia-ciberseguridad-0.1.0-alpha.7.tgz 1728a190...` | `{"consumer":"PASS","externalDigestVerified":true,...}`; exit 0 |
| `python3 scripts/install_manifest.py check --manifest downloads/agntia-ciberseguridad-0.1.0-alpha.7.install-manifest.json` | PASS; `source_sha = 1c6213395075a37a1066a7eb9700d75a6bf1ece8` |
| `python3 scripts/verify_artifact.py --artifact ...alpha.7.tgz --manifest ...alpha.7.install-manifest.json` | `artifact_verification: PASS`; todos los checks `true` |
| `python3 -m py_compile agntia_ciberseguridad/host_bridge.py` | OK |
| `python3 scripts/validate_foundation.py` | PASS |
| Smoke de `dist/capability-package.js` | versión `0.1.0-alpha.7`, 32 capacidades, IDs de manifiesto = ejecutores |

Artefacto: `downloads/agntia-ciberseguridad-0.1.0-alpha.7.tgz` (33686 bytes, SHA256 `1728a19058403ca2fc16f2daa0751f5f7d24ab195c20c610320ecbcd423e597f`); manifiesto con `source_sha = 1c62133...`. Se conservan alpha.5 y alpha.6.

Pendiente para el owner sobre alpha.7: ejecutar suites Python y SDK (el test existente cambia solo la expectativa de versión/conteo; no hay casos nuevos), probar entradas cerradas, salida malformada, tenant/actor distinto y fallo sin puerto de las 10 capacidades, y la integración real de cada puerto del padre. Bloqueos sin cambios: `security.compliance.evaluate` (catálogo legal caducado, requiere revisión humana), `security.sbom.generate`, `security.lab.*`, planes de incidente/recuperación sin ruta HTTP e integración en `agente`.

## 7. Rollback

- Revertir `1c6213395075a37a1066a7eb9700d75a6bf1ece8` devuelve el paquete a alpha.6 (22 capacidades) y retira los métodos/allowlist de alpha.7; no hay migración de esquema.
- Revertir `afb961f4d57bd2cd02b734579b1078b94eadaacd` devuelve el paquete a alpha.5 y retira los métodos/allowlist nuevos; no hay migración de esquema.
- Los merges de reconciliación pueden revertirse en orden inverso (`f81f21c`, `78ad335`, `0c69773`, `dbbd5f8`, `c52a251`) sin tocar `main` ni datos.
- El artefacto alpha.5 y su manifiesto se conservan intactos en `downloads/`.
