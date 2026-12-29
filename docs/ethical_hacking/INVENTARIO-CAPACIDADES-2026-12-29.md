# Inventario de capacidades — 2026-12-29

Alcance de esta medición: código real de `agntia-ciberseguridad` en la rama de campaña
(HEAD de trabajo 2026-12-29, base `e703344` + motor pentest de esta campaña) y lo que
la auditoría del owner reporta sobre `agente`. **No** hay acceso de escritura ni
checkout de `agente` en este entorno. Todo lo marcado «sin evidencia» o «no acreditado»
no se ha podido comprobar contra el padre.

Leyenda de columnas:

- **impl**: existe implementación en el hijo (manifiesto + executor + puerto o lógica).
- **test**: evidencia de prueba. «Parcial» = hay test de paquete en
  `typescript/test/capability-package.test.mjs`; la campaña alpha.7 solo ejecutó
  build/typecheck, procedencia, pack determinista y consumidor. No se ejecutaron
  suites en esa campaña.
- **pack**: artefacto instalable. alpha.7: `0.1.0-alpha.7`, 33686 bytes, SHA256
  `1728a19058403ca2fc16f2daa0751f5f7d24ab195c20c610320ecbcd423e597f`, content digest
  `d109a9bb7eed03d0f86ab8bfaff878228d71773be57cfdb1cab8dc1eac36df9b`.
- **inst**: instalada en `agente`. **auth**: autorizada en `agente`.
- **from_agent**: invocable de extremo a extremo desde `agente` (runner/chat).
- **autón**: ejecutada por el pentester sin intervención humana dentro del bucle.
- **evidence**: fuente principal en el hijo.

## 1. Capacidades C8 del paquete alpha.7 (32 IDs)

Fuente común de manifiesto y executor: `typescript/src/capability-package.ts`.
Allowlist del puente: `agntia_ciberseguridad/host_bridge.py`. El puente traduce el ID
C8 a un permiso hijo existente; no crea permisos nuevos. 31 IDs tienen puerto en el
puente. `security.configuration.evaluate` es evaluación offline pura y no tiene puerto.

| ID C8 | Permiso hijo | impl | test | pack | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|---|
| security.assets.read | assets.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 en padre, puerto real y E2E |
| security.findings.read | findings.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7, puerto real y E2E |
| security.jobs.read | jobs.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7, puerto real y E2E |
| security.configuration.evaluate | (sin puerto; offline) | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; config-evaluation.ts | Pin alpha.7 y E2E; no es pentest ni inspección en vivo |
| security.audit.preview | audits.preview | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto auditPreview |
| security.audit.submit | jobs.submit | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7, E2E; ejecución real bloqueada por gates |
| security.scan.secrets | jobs.submit | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/gitleaks.py | Pin alpha.7; Gitleaks real sobre activo propio y E2E |
| security.scan.dependencies | jobs.submit | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/osv.py | Pin alpha.7; feed OSV real verificado y E2E |
| security.scan.source | jobs.submit | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/semgrep.py | Pin alpha.7; reglas y resultados reales; E2E |
| security.scan.container | jobs.submit | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; adapters/trivy.py | Pin alpha.7; Trivy real de configuración y E2E |
| security.asset.read | assets.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto assetRead |
| security.grant.read | grants.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto grantRead |
| security.snapshot.read | assets.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto snapshotRead |
| security.findings.history.read | findings.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto findingHistoryRead |
| security.report.read | reports.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto reportRead |
| security.audit.integrity.read | audit.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto integrityRead |
| security.budget.read | budget.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto budgetRead |
| security.governance.sources.read | governance.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; fuente legal caducada sigue sin certificar |
| security.agent.manifests.read | agents.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto agentManifestsRead |
| security.job.cancel | jobs.cancel | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto jobCancel |
| security.evidence.read | evidence.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; solo metadatos, sin contenido |
| security.metrics.read | jobs.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E del puerto metricsRead |
| security.notes.propose | notes.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; nota local, sin efecto externo |
| security.assets.register | assets.register | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; destino debe estar configurado en servidor |
| security.incident.timeline.read | governance.read | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; solo metadatos con hash |
| security.privacy.review | privacy.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; ejecución y notificación no ocurren |
| security.privacy.breach.prepare | privacy.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; hechos desconocidos explícitos |
| security.findings.triage | reviews.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; requiere evidencia revisada y aprobación humana |
| security.fraud.message.evaluate | governance.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; sin veredicto ni visita de enlaces |
| security.incident.open | governance.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; sin contención ni notificación |
| security.remediation.propose | governance.propose | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; merge y deploy deshabilitados |
| security.report.generate | reports.create | Sí | Parcial | alpha.7 | Sin evidencia | Sin evidencia | No acreditado | No | capability-package.ts; host_bridge.py | Pin alpha.7 y E2E; cobertura incompleta declarada |

Recuento: 32 implementadas en el hijo, 32 empaquetadas en alpha.7, 31 con puerto en
`host_bridge.py`, 0 instaladas/autorizadas con evidencia, 0 invocables de extremo a
extremo desde `agente`, 0 autónomas.

## 2. Capacidades del padre mencionadas por la auditoría (4 IDs)

No verificadas en este entorno; se recogen como las reporta la auditoría del owner.
`docs/capability-export-c8/MT02-INVENTARIO-CAPACIDADES.md` es el inventario hijo de
referencia.

| ID en agente | impl en agente | test | pack en hijo | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|
| security.assets.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.7) | Desconocido | Desconocido | No acreditado | No | docs/ethical_hacking/CAMPANA-CIERRE-CAPACIDADES-C8.md | Fijar alpha.7, conectar puerto y E2E |
| security.findings.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.7) | Desconocido | Desconocido | No acreditado | No | misma | Fijar alpha.7, conectar puerto y E2E |
| security.jobs.read | Sí (según auditoría) | Sin evidencia aquí | Sí (alpha.4 documentado; usar alpha.7) | Desconocido | Desconocido | No acreditado | No | misma | Fijar alpha.7, conectar puerto y E2E |
| security.configuration.evaluate | Sí (evaluación offline) | Sin evidencia aquí | Sí (alpha.7) | Desconocido | Desconocido | No acreditado | No | capability-package.ts; host bridge sin puerto | Fijar alpha.7 y E2E; no realiza pentest |

## 3. Motor de pentest autónomo añadido el 2026-12-29 (4 rutas, aún sin C8)

Implementación: `agntia_ciberseguridad/pentest/engine.py` y `routes.py`. No es una
capacidad C8 todavía: no está en el manifiesto alpha.7 ni en `host_bridge.py`.

| Ruta / función | Permiso reutilizado | impl | test | pack | inst | auth | from_agent | autón | evidence | remaining_work |
|---|---|---|---|---|---|---|---|---|---|---|
| POST /v1/tenants/{tenant}/pentest/plans | audits.preview | Sí | Sí (2026-12-29) | No (pendiente) | Sin evidencia | Sin evidencia | No acreditado | Parcial: planifica sin ejecutar | pentest/engine.py; tests/integration/test_pentest_campaign.py | Export C8, pin en padre y E2E |
| POST /v1/tenants/{tenant}/pentest/jobs | jobs.submit | Sí | Sí (2026-12-29) | No (pendiente) | Sin evidencia | Sin evidencia | No acreditado | Sí (encola el siguiente paso con clave de idempotencia del host) | misma | Export C8 y E2E; ejecución real sigue tras release gates |
| GET /v1/tenants/{tenant}/pentest/status | findings.read + jobs.read | Sí | Sí (2026-12-29) | No (pendiente) | Sin evidencia | Sin evidencia | No acreditado | Parcial: correlaciona y prioriza hipótesis | misma | Export C8 y E2E |
| POST /v1/tenants/{tenant}/pentest/retests | jobs.submit | Sí | Sí (2026-12-29) | No (pendiente) | Sin evidencia | Sin evidencia | No acreditado | Parcial: programa retest de hallazgos remediados | misma | Export C8 y E2E |

Prueba ejecutada el 2026-12-29: `python3 -m unittest tests.integration.test_pentest_campaign -v`
→ 5 tests OK (escáner simulado; no acredita binarios reales). Baseline AD-01 reejecutado:
6 tests OK.

## 4. Lectura cuantitativa

- Capacidades C8 existentes: 32 implementadas y empaquetadas en alpha.7; 0 con E2E
  acreditado en `agente` desde este entorno.
- Capacidades del pentester autónomo: 4 rutas nuevas implementadas y probadas de
  foco; 0 exportadas aún a C8; 0 con validación ofensiva real; 0 con explotación
  confirmada.
- El motor nuevo no reclama explotación: las hipótesis llevan `confirmed: false`,
  `exploitation: "unknown"`, `autonomous_validation: false` y
  `requires_human_authorized_validation: true`; el resumen devuelve
  `confirmed_exploitable: 0`.
- La ejecución de escáneres sigue cerrada por defecto (`ReleaseGates`); el plan
  devuelve `execution_gate: "blocked"` y `ready_but_release_gate_blocked` cuando
  corresponde.
