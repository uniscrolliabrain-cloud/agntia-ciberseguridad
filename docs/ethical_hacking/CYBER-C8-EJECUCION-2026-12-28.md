# CYBER-C8 — Ejecución parcial verificada y handoff

> **Continuación 2026-12-28:** reconciliación de ramas y artefacto alpha.7 con 32 capacidades (previamente alpha.6 con 22) en [FREEBUFF-AVANCE-2026-12-28.md](FREEBUFF-AVANCE-2026-12-28.md). Este documento conserva la evidencia alpha.5.

Fecha: 2026-12-28.
Rama: `campaign/cyber-c8` (base `d9e1015`; sin tocar `main`).
Repositorio hijo: `uniscrolliabrain-cloud/agntia-ciberseguridad`.
Repositorio padre `uniscrolliabrain-cloud/agente`: **BLOCKED** — no está disponible en este workspace y las reglas prohíben modificarlo sin autorización expresa. No se ha modificado ni desplegado nada en el padre.

Este documento sustituye a los estados provisionales de MT01/MT02/MT03 en lo relativo al artefacto y las capacidades C8. **Ninguna capacidad se declara terminada**: el artefacto, los contratos y las pruebas del hijo están verificados; el registro C8 real, los puertos confiables y el E2E desde Agente siguen pendientes.

## 1. Reconciliación real (MT01)

| Superficie | Estado real antes | Delta aplicado | No duplicado |
|---|---|---|---|
| `agntia_ciberseguridad/` middleware Python | 293 tests OK tras el cambio (289 previos), 8 skipped Docker | Reutilizado sin cambios de rutas, motores ni esquema | Persistencia, auth, policy, jobs, vault, governance |
| `typescript/src/capability-package.ts` | 4 capacidades C8 (3 lecturas + configuración) | 10 capacidades con input cerrado y puertos tipados | `evaluateConfiguration` y lecturas existentes se conservan |
| `typescript/src/client.ts` | lecturas, auditoría, manifiestos, delegaciones, outbox | métodos tipados para fraude, incidente, remediación, informe y lectura de registro de gobernanza | Reutiliza `#request`, validación cerrada y errores existentes |
| `agntia_ciberseguridad/host_bridge.py` | solo lecturas | `resolve_host_capability` con allowlist explícita C8 → permiso hijo | Sigue siendo adaptador puro; no crea identidad ni tokens |
| `agntia_ciberseguridad/governance/*` | motores y rutas existentes | expuestos por C8 mediante puertos; sin cambios internos | legal, privacidad, fraude, incidentes, remediación, store |
| `agntia_ciberseguridad/jobs/*`, `snapshots.py`, `reports.py` | existentes | reutilizados en `security.audit.submit` y `security.report.generate` | sin segundo runtime ni segunda cola |
| `adversarial_lab/` | independiente y sintético | sin cambios; no se ejecutaron pruebas activas externas | fuera de alcance salvo laboratorio aislado |

Rutas reales reutilizadas (sin endpoints nuevos): `POST audits/preview`, `POST audits`, `POST fraud/observations`, `POST incidents`, `POST remediations`, `POST reports`, `GET governance/records/{id}`, `POST delegations/use` y lecturas existentes.

## 2. Cambios (MT02/MT03)

Commit de implementación: **`2c4ffd57bf873a062eb7f3543d5f2fc6efbd7dde`**.

| Archivo | Cambio |
|---|---|
| `typescript/src/capability-package.ts` | versión `0.1.0-alpha.5`; 10 capacidades; puertos opcionales fallan cerrado con `SECURITY_HOST_PORT_UNAVAILABLE`; input cerrado; identidad/tenant/actor y `receiptRef` verificados; `security.audit.submit` exige `idempotencyKey` del contexto host |
| `typescript/src/client.ts` | `fraudObserve`, `createIncident`, `remediationPlan`, `generateReport`, `governanceRecord`; rechazo de campos desconocidos, fugas de tenant y fechas sin zona |
| `agntia_ciberseguridad/host_bridge.py` | `resolve_host_capability` con allowlist explícita; identidad ausente/inválida se rechaza antes del catálogo; sin shell/HTTP genérico |
| `typescript/PROVENANCE.json` | regenerado: content digest `7b0dde87b5b82b55c41e0033534364900edfbd7387a597efd30328dd538ceb71` |
| `typescript/package.json`, `package-lock.json` | versión `0.1.0-alpha.5` |
| `typescript/scripts/verify-consumer.mjs` | consume el tarball en directorio limpio y verifica 10 capacidades y fallo sin puerto |
| `tests/unit/test_host_bridge.py`, `typescript/test/client.test.mjs`, `typescript/test/capability-package.test.mjs` | pruebas positivas y negativas nuevas |
| `downloads/agntia-ciberseguridad-0.1.0-alpha.5.tgz` | artefacto determinista instalable |

### Matriz de capacidades C8

| ID | Versión | Motor/ruta hijo reutilizada | Puerto host | Aprobación / efecto | Estado de evidencia |
|---|---|---|---|---|---|
| `security.assets.read` | 2.0.0 | `POST delegations/use` (`assets.read`) | `read` | sí / `at-most-once` | contrato + tests hijo; E2E Agente NOT_RUN |
| `security.findings.read` | 2.0.0 | `POST delegations/use` (`findings.read`) | `read` | sí / `at-most-once` | contrato + tests hijo; E2E Agente NOT_RUN |
| `security.jobs.read` | 2.0.0 | `POST delegations/use` (`jobs.read`) | `read` | sí / `at-most-once` | contrato + tests hijo; E2E Agente NOT_RUN |
| `security.configuration.evaluate` | 1.0.0 | `config-evaluation.ts` / `config_evaluation.py` | ninguno (offline) | no / idempotente | paridad + tests hijo; registro padre NOT_RUN |
| `security.audit.preview` | 1.0.0 | `POST audits/preview` | `auditPreview` | no / idempotente, sin scan | contrato + tests; E2E Agente NOT_RUN |
| `security.audit.submit` | 1.0.0 | `POST audits` (Idempotency-Key) | `auditSubmit` | sí / idempotente, job durable | contrato + tests; E2E Agente NOT_RUN |
| `security.fraud.message.evaluate` | 1.0.0 | `POST fraud/observations` | `fraudEvaluate` | no / `at-most-once`, solo señales | contrato + tests; E2E Agente NOT_RUN |
| `security.incident.open` | 1.0.0 | `POST incidents` | `incidentOpen` | no / idempotente por `case_key` | contrato + tests; E2E Agente NOT_RUN |
| `security.remediation.propose` | 1.0.0 | `POST remediations` | `remediationPropose` | sí / `at-most-once`, solo fixture lab | contrato + tests; E2E Agente NOT_RUN |
| `security.report.generate` | 1.0.0 | `POST reports` | `reportGenerate` | no / idempotente, informe inmutable | contrato + tests; E2E Agente NOT_RUN |

Ninguna fila cumple la definición de terminado completa de `CAMPANA-CIERRE-CAPACIDADES-C8.md`: falta registro C8 en el padre, puerto real conectado en Agente, SOP ejecutable y E2E desde chat. Se muestran como **empaquetadas y probadas en el hijo**, no como terminadas.

## 3. Evidencia reproducible

Comandos ejecutados en el workspace el 2026-12-28 (salidas reales condensadas):

| Comprobación | Comando | Resultado |
|---|---|---|
| Suite Python | `python3 -m unittest discover -s tests -q` | `Ran 293 tests ... OK (skipped=8)` · exit 0 |
| Suite SDK | `cd typescript && npm test` | `tests 21 · pass 19 · fail 0 · skipped 2` · exit 0 |
| Procedencia | `npm run provenance:check` | `verified ... content_digest 7b0dde87…` · exit 0 |
| Pack determinista | `npm run pack:deterministic -- --out ../downloads` | 18772 bytes · SHA256 `7342c1c2e65899d114186e487d1228ca238479767317d6247a165626c172574e` |
| Consumidor limpio | `node typescript/scripts/verify-consumer.mjs downloads/agntia-ciberseguridad-0.1.0-alpha.5.tgz` | `{"consumer":"PASS",...}` · exit 0 |
| Manifiesto instalación | `python3 scripts/install_manifest.py build …` | `PASS`, 4 capacidades hijo declaradas · exit 0 |
| Verificación artefacto | `python3 scripts/verify_artifact.py --artifact … --manifest … --provenance …` | `artifact_verification: PASS`, todos los checks true · exit 0 |
| Check manifiesto | `python3 scripts/install_manifest.py check --manifest …` | `PASS` · exit 0 |

Artefacto: `downloads/agntia-ciberseguridad-0.1.0-alpha.5.tgz` (18772 bytes).
SHA256: `7342c1c2e65899d114186e487d1228ca238479767317d6247a165626c172574e`.
Content digest: `7b0dde87b5b82b55c41e0033534364900edfbd7387a597efd30328dd538ceb71`.
Manifiesto: `downloads/agntia-ciberseguridad-0.1.0-alpha.5.install-manifest.json`.
Los 8 skips son tests Docker opt-in; no se ejecutaron escáneres reales ni pruebas externas activas.

## 4. Bloqueos y límites

- **BLOCKED — integración padre**: `agente` no está en el workspace; no se ha actualizado `vendor/`, pin, lock, registro C8, `CyberSdkBridge`, bootstrap API/worker, event-relay, cognition-adapter ni SOP runner. No se ha abierto PR.
- **BLOCKED — E2E desde chat Pedro/LAIA**: requiere la composición real del padre y autorizaciones vigentes; no se simula como PASS.
- **BLOCKED — catálogo legal**: `legal_sources.json` tiene `review_valid_until: 2026-12-10`, ya vencido a 2026-12-28. `security.compliance.evaluate` no se exporta a C8; evaluar con fuentes caducadas produce `expired_review_window` por diseño. Requiere revisión humana y actualización fechada.
- **BLOCKED — capacidades MT02 no implementadas como contrato C8**: `security.sbom.generate`, `security.scan.*`, `security.privacy.*`, `security.recovery.plan`, `security.lab.*`, `security.evidence.read`, `security.metrics.read`, `security.notes.propose` (existe en API hijo pero no se añadió al paquete C8). No se declaran disponibles.
- **Fuera de alcance por campaña**: pruebas activas externas, explotación autónoma, phishing real, salida a Internet, producción y compras.
- **Pendiente**: revisión independiente, aceptación del owner, licencia/DPA y `production_enabled=false` intacto.

## 5. Handoff para la integración definitiva en Agente

1. Crear rama `campaign/cyber-c8` en `agente` desde su `main` congelado; no tocar `main`.
2. Copiar/verificar el artefacto y su procedencia antes de fijarlo:
   - tarball SHA256 `7342c1c2…` y content digest `7b0dde87…`;
   - ejecutar `verify_artifact.py` y `install_manifest.py check` sobre el manifiesto incluido;
   - fijar `@agntia/ciberseguridad` a `0.1.0-alpha.5` en `package.json` y lock; sustituir la referencia alpha.4 solo tras revisar el diff.
3. Una sola factoría: importar `createCyberCapabilityPackage` de `@agntia/ciberseguridad/capability-package` y eliminar composición duplicada tras probar consumidores. API y worker deben usar la misma composición.
4. Puertos confiables (servidor, nunca modelo):
   - `read` → `CyberSdkBridge` existente; delegación de un uso, sin reintento.
   - `auditPreview` → `CyberClient.auditPreview`; el host elige `asset_id` y `grant_id`.
   - `auditSubmit` → `CyberClient.submitAudit(input, ctx.idempotencyKey)`; `snapshot_id/hash` obtenidos por el host antes; sin retry ciego.
   - `fraudEvaluate` → `CyberClient.fraudObserve`; mensaje tratado como no confiable; sin envío ni pago.
   - `incidentOpen` → `CyberClient.createIncident`; evidencia y activo del tenant.
   - `remediationPropose` → `CyberClient.remediationPlan`; solo fixtures de laboratorio autorizados.
   - `reportGenerate` → `CyberClient.generateReport`; salida con `security_guarantee=false`.
   - `resolve_host_capability` del hijo permite mapear identidad host verificada a permiso hijo; no sustituye la autenticación del padre.
5. Registro y política: registrar solo capacidades con puerto real. `security.audit.submit` y `security.remediation.propose` exigen aprobación humana; las lecturas exigen delegación de un uso; sin puerto/grant/aprobación devolver `denied` o `unavailable` antes del despacho. Timeout después de despacho → `unknown`/reconciliation, nunca duplicar.
6. SOPs componibles para Pedro y LAIA (el chat comunica el estado real, sin inventar resultados):

| SOP | Secuencia de capacidades | Resultado esperado |
|---|---|---|
| Auditoría de repo autorizado | `security.audit.preview` → aprobación → snapshot host → `security.audit.submit` → polling job → `security.findings.read` | preflight, job, hallazgos y receipt; si falta grant: denied |
| Consulta de hallazgos | delegación de un uso → `security.findings.read` | datos minimizados con `security_guarantee=false` |
| Evaluación de configuración | `security.configuration.evaluate` con snapshot explícito | resultado offline; `unknown` no es `pass` |
| Correo sospechoso | `security.fraud.message.evaluate` | señales e incertidumbre; sin envío ni bloqueo |
| Incidente | `security.incident.open` | caso `detected`; notificación no evaluada |
| Reparación propuesta | `security.remediation.propose` → revisión humana | plan privado; merge/deploy deshabilitados |
| Informe | `security.report.generate` | informe con cobertura y `security_guarantee=false` |
| Activo sin autorización | cualquier capacidad | denegación sin efecto ni creación de job |

7. Conectar event-relay y cognition-adapter al bus/memoria canónicos con deduplicación, ACK, redacción y autorización; no memoria paralela.
8. Ejecutar en Agente: build, typecheck, tests, consumo limpio, pruebas negativas de identidad/tenant/scope/expiración/revocación/replay/timeout y E2E por cada SOP antes de registrar la capacidad como lista. Mantener `production_enabled=false` hasta aceptación.

## 6. Rollback

- Revertir `2c4ffd57bf873a062eb7f3543d5f2fc6efbd7dde` en la rama de campaña restaura alpha.4 y el puente de solo lecturas.
- En el padre: conservar el pin alpha.4 y no registrar los 6 IDs nuevos; no hay migración de esquema nueva en el hijo.
- Eliminar el artefacto alpha.5 de `vendor/` y restaurar lock si se revierte el pin.
- Sin cambios en `main`, sin despliegue y sin efectos externos; el rollback no requiere migración de datos.

## 7. Próximo paso

Integrar en `agente` con autorización del owner, empezar por capacidades de solo lectura/configuración y auditoría propuesta, ejecutar E2E de denegación y reconciliación, y actualizar el catálogo legal antes de exponer cualquier evaluación de cumplimiento.
