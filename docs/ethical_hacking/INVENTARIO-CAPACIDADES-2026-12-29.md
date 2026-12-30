# Inventario de capacidades — 2026-12-29

> **Actualización 2026-12-30:** el paquete vigente es `0.1.0-alpha.10` con 45
> capacidades C8. Se añaden `security.pentest.attack.catalog.read`,
> `security.pentest.lab.run.propose`, `security.pentest.lab.run.execute`,
> `security.pentest.coverage.read` y `security.pentest.decision.record`; todas
> mantienen laboratorio sintético, revisión humana y `production_enabled=false`.
> Detalle en [PENTEST-ADVERSARIAL-LAB-2026-12-30.md](PENTEST-ADVERSARIAL-LAB-2026-12-30.md).

Alcance de esta medición: código real de `agntia-ciberseguridad` en la rama de campaña
(HEAD de trabajo 2026-12-29, base `e703344` + motor pentest de esta campaña) y lo que
la auditoría del owner reporta sobre `agente`. **No** hay acceso de escritura ni
checkout de `agente` en este entorno. Todo lo marcado «sin evidencia» o «no acreditado»
no se ha podido comprobar contra el padre.

Leyenda de columnas:

- **impl**: existe implementación en el hijo (manifiesto + executor + puerto o lógica).
- **test**: evidencia de prueba. «Parcial» = hay test de paquete en
  `typescript/test/capability-package.test.mjs`; en alpha.9 se ejecutaron además los
  dos ficheros SDK de foco (20 pass, 1 skip) y los tests Python del pentester
  (validación de laboratorio, motor y puente host). No se ejecutaron suites completas
  ni CI.
- **pack**: artefacto instalable. alpha.9: `0.1.0-alpha.9`, 40631 bytes, SHA256
  `8d5f7a53eb8bf76a8be437c09dd10f8329e2fcca00ab49299fe52c271eacf093`, content digest
  `3f718bf76eab800adbb7dc6e6e1cfcfceea135291d654d11056b96b6817b926c`.
  Se conserva alpha.8 (38 capacidades) para rollback.
- **inst**: instalada en `agente`. **auth**: autorizada en `agente`.
- **from_agent**: invocable de extremo a extremo desde `agente` (runner/chat).
- **autón**: ejecutada por el pentester sin intervención humana dentro del bucle.
- **evidence**: fuente principal en el hijo.

## 1. Capacidades C8 del paquete alpha.9 (40 IDs)

Fuente común de manifiesto y executor: `typescript/src/capability-package.ts`.
Allowlist del puente: `agntia_ciberseguridad/host_bridge.py`. El puente traduce el ID
C8 a un permiso hijo existente; no crea permisos nuevos. 39 IDs tienen puerto en el
puente. `security.configuration.evaluate` es evaluación offline pura y no tiene puerto.

| ID C8 | Permiso hijo | impl | test | pack | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|---|
| security.assets.read | assets.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 en padre, puerto real y E2E |
| security.findings.read | findings.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8, puerto real y E2E |
| security.jobs.read | jobs.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8, puerto real y E2E |
| security.configuration.evaluate | (sin puerto; offline) | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; config-evaluation.ts | Pin alpha.8 y E2E; no es pentest ni inspección en vivo |
| security.audit.preview | audits.preview | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto auditPreview |
| security.audit.submit | jobs.submit | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8, E2E; ejecución real bloqueada por gates |
| security.scan.secrets | jobs.submit | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/gitleaks.py | Pin alpha.8; Gitleaks real sobre activo propio y E2E |
| security.scan.dependencies | jobs.submit | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/osv.py | Pin alpha.8; feed OSV real verificado y E2E |
| security.scan.source | jobs.submit | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/semgrep.py | Pin alpha.8; reglas y resultados reales; E2E |
| security.scan.container | jobs.submit | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/trivy.py | Pin alpha.8; Trivy real de configuración y E2E |
| security.asset.read | assets.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto assetRead |
| security.grant.read | grants.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto grantRead |
| security.snapshot.read | assets.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto snapshotRead |
| security.findings.history.read | findings.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto findingHistoryRead |
| security.report.read | reports.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto reportRead |
| security.audit.integrity.read | audit.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto integrityRead |
| security.budget.read | budget.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto budgetRead |
| security.governance.sources.read | governance.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; fuente legal caducada sigue sin certificar |
| security.agent.manifests.read | agents.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto agentManifestsRead |
| security.job.cancel | jobs.cancel | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto jobCancel |
| security.evidence.read | evidence.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; solo metadatos, sin contenido |
| security.metrics.read | jobs.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E del puerto metricsRead |
| security.notes.propose | notes.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; nota local, sin efecto externo |
| security.assets.register | assets.register | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; destino debe estar configurado en servidor |
| security.incident.timeline.read | governance.read | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; solo metadatos con hash |
| security.privacy.review | privacy.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; ejecución y notificación no ocurren |
| security.privacy.breach.prepare | privacy.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; hechos desconocidos explícitos |
| security.findings.triage | reviews.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; requiere evidencia revisada y aprobación humana |
| security.fraud.message.evaluate | governance.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; sin veredicto ni visita de enlaces |
| security.incident.open | governance.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; sin contención ni notificación |
| security.remediation.propose | governance.propose | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; merge y deploy deshabilitados |
| security.report.generate | reports.create | Sí | Parcial | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.8 y E2E; cobertura incompleta declarada |
| security.pentest.plan | audits.preview | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: planifica sin ejecutar | capability-package.ts; host_bridge.py; pentest/engine.py | Pin alpha.8, puerto real y E2E |
| security.pentest.submit | jobs.submit | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: encola el siguiente paso con clave del host | capability-package.ts; host_bridge.py; pentest/engine.py | Pin alpha.8 y E2E; ejecución real tras release gates |
| security.pentest.status.read | findings.read (+ jobs.read) | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: correlaciona hipótesis | capability-package.ts; host_bridge.py; pentest/engine.py | Pin alpha.8 y E2E |
| security.pentest.retest | jobs.submit | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: programa retest de remediados | capability-package.ts; host_bridge.py; pentest/engine.py | Pin alpha.8 y E2E |
| security.pentest.notebook.read | audits.preview (+ findings.read/jobs.read) | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: cuaderno minimizado para el LLM | capability-package.ts; host_bridge.py; pentest/planner.py | Pin alpha.8 y E2E; conectar el adaptador del LLM en el host |
| security.pentest.decide | audits.preview (+ findings.read/jobs.read) | Sí | Sí (campaña 2026-12-29) | alpha.8 | Sin evidencia | Sin evidencia | No acreditado | Parcial: valida la propuesta cerrada sin efectos | capability-package.ts; host_bridge.py; pentest/planner.py | Pin alpha.8 y E2E; registrar decisiones en la memoria canónica |
| security.pentest.validation.propose | governance.propose (+ audits.preview/findings.read/jobs.read) | Sí | Sí (campaña 2026-12-29) | alpha.9 | Sin evidencia | Sin evidencia | No acreditado | Parcial: propone sobre hipótesis vigente con revisión humana obligatoria | capability-package.ts; host_bridge.py; pentest/lab_validation.py | Pin alpha.9 y E2E; exige lab_mode y activo en allowlist |
| security.pentest.validation.execute | governance.review (humano en servidor) | Sí | Sí (campaña 2026-12-29) | alpha.9 | Sin evidencia | Sin evidencia | No acreditado | Parcial: sonda pura revisada por otro humano; `synthetic_lab_only` | capability-package.ts; host_bridge.py; pentest/lab_validation.py | Pin alpha.9 y E2E; nunca prueba objetivos reales ni confirma explotación en producción |

Recuento: 40 implementadas en el hijo, 40 empaquetadas en alpha.9, 39 con puerto en
`host_bridge.py`, 0 instaladas/autorizadas con evidencia, 0 invocables de extremo a
extremo desde `agente`, 0 autónomas. Las pruebas de foco del pentester y de la
validación de laboratorio (Python y SDK) se ejecutaron en esta campaña; el resto de
capacidades mantiene la evidencia previa.

## 2. Capacidades del padre mencionadas por la auditoría (4 IDs)

No verificadas en este entorno; se recogen como las reporta la auditoría del owner.
`docs/capability-export-c8/MT02-INVENTARIO-CAPACIDADES.md` es el inventario hijo de
referencia.

| ID en agente | impl en agente | test | pack en hijo | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|
| security.assets.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.8) | Desconocido | Desconocido | No acreditado | No | docs/ethical_hacking/CAMPANA-CIERRE-CAPACIDADES-C8.md | Fijar alpha.8, conectar puerto y E2E |
| security.findings.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.8) | Desconocido | Desconocido | No acreditado | No | misma | Fijar alpha.8, conectar puerto y E2E |
| security.jobs.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.8) | Desconocido | Desconocido | No acreditado | No | misma | Fijar alpha.8, conectar puerto y E2E |
| security.configuration.evaluate | Sí (evaluación offline) | Sin evidencia aquí | Sí (alpha.8) | Desconocido | Desconocido | No acreditado | No | capability-package.ts; host bridge sin puerto | Fijar alpha.8 y E2E; no realiza pentest |

## 3. Motor de pentest autónomo añadido el 2026-12-29 (8 rutas; 8 en C8 alpha.9)

Implementación: `agntia_ciberseguridad/pentest/engine.py`, `planner.py`,
`lab_validation.py` y `routes.py`.
Exportado a C8: 6 capacidades en alpha.8 (`security.pentest.plan`,
`security.pentest.submit`, `security.pentest.status.read`,
`security.pentest.retest`, `security.pentest.notebook.read`,
`security.pentest.decide`) y 2 de validación en alpha.9
(`security.pentest.validation.propose`, `security.pentest.validation.execute`).

| Ruta / función | Permiso reutilizado | impl | test | pack | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|---|
| POST /v1/tenants/{tenant}/pentest/plans | audits.preview | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: planifica sin ejecutar | pentest/engine.py; tests/integration/test_pentest_campaign.py | Pin en padre y E2E |
| POST /v1/tenants/{tenant}/pentest/jobs | jobs.submit | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: encola el siguiente paso con clave del host | misma | Pin y E2E; ejecución real sigue tras release gates |
| GET /v1/tenants/{tenant}/pentest/status | findings.read + jobs.read | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: correlaciona y prioriza hipótesis | misma | Pin y E2E |
| POST /v1/tenants/{tenant}/pentest/retests | jobs.submit | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: programa retest de remediados | misma | Pin y E2E |
| POST /v1/tenants/{tenant}/pentest/notebooks | audits.preview + findings.read + jobs.read | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: cuaderno minimizado para el LLM | pentest/planner.py; tests/integration/test_pentest_campaign.py | Pin y E2E; adaptador del LLM en el host |
| POST /v1/tenants/{tenant}/pentest/decisions | audits.preview + findings.read + jobs.read | Sí | Sí (2026-12-29) | Sí (alpha.8) | Sin evidencia | Sin evidencia | No acreditado | Parcial: valida propuesta cerrada sin efectos | misma | Pin y E2E; libreta de decisiones en memoria canónica |

| POST /v1/tenants/{tenant}/pentest/validations | audits.preview + findings.read + jobs.read + governance.propose | Sí | Sí (2026-12-29) | Sí (alpha.9) | Sin evidencia | Sin evidencia | No acreditado | Parcial: propone validación de laboratorio con revisión humana | pentest/lab_validation.py; tests/integration/test_pentest_lab_validation.py | Pin alpha.9 y E2E |
| POST /v1/tenants/{tenant}/pentest/validations/{record_id}/execute-lab | governance.review (humano) + revisión vigente | Sí | Sí (2026-12-29) | Sí (alpha.9) | Sin evidencia | Sin evidencia | No acreditado | Parcial: sonda pura en gemelo sintético sin red ni credenciales reales | pentest/lab_validation.py; docs/ethical_hacking/VALIDACION-OFENSIVA-LAB-2026-12-29.md | Pin alpha.9 y E2E; nunca prueba objetivos reales |

Pruebas ejecutadas el 2026-12-29: `tests.integration.test_pentest_lab_validation` → 8
tests OK; `tests.integration.test_pentest_campaign` → 10 tests OK (escáner simulado;
no acredita binarios reales); `tests.unit.test_host_bridge` → 11 OK; SDK
`test/capability-package.test.mjs` + `test/client.test.mjs` → 20 pass, 1 skip (live
contract sin servidor). Baseline AD-01 y validador documental ejecutados de nuevo
tras los cambios.

## 4. Lectura cuantitativa

- Capacidades C8 existentes: 40 implementadas y empaquetadas en alpha.9; 0 con E2E
  acreditado en `agente` desde este entorno.
- Capacidades del pentester autónomo: 8 rutas implementadas, probadas de foco y
  exportadas a C8 (6 del motor en alpha.8 y 2 de validación en alpha.9); 0 con
  explotación en producción confirmada. La vulnerabilidad solo puede quedar
  `lab_reproduced` en un gemelo sintético con revisión humana; la frontera del LLM
  (`notebook`/`decide`) está implementada sin efectos y sin adaptador real de modelo
  en el host.
- El motor nuevo no reclama explotación: las hipótesis llevan `confirmed: false`,
  `exploitation: "unknown"`, `autonomous_validation: false` y
  `requires_human_authorized_validation: true`; el resumen devuelve
  `confirmed_exploitable: 0`.
- La ejecución de escáneres sigue cerrada por defecto (`ReleaseGates`); el plan
  devuelve `execution_gate: "blocked"` y `ready_but_release_gate_blocked` cuando
  corresponde.
