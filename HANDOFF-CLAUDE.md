# Handoff para Claude — pasar `agntia-ciberseguridad` a `agente`

Fecha: 2026-12-30 (base 2026-12-29).
Repositorio hijo: `uniscrolliabrain-cloud/agntia-ciberseguridad`.
Rama de entrega: `campaign/pentest-autonomo-20261229` (continúa `campaign/claude-handoff-20261229`; 63 commits sobre la base congelada `d9e10155175ef56e6bbc7aba0d6ce1c632b2d0ff`).
La base de la campaña es `origin/main` `d9e10155175ef56e6bbc7aba0d6ce1c632b2d0ff`.

## Situación

En este entorno no hay checkout ni permiso de escritura sobre el repositorio padre `uniscrolliabrain-cloud/agente`, y las reglas del proyecto prohíben modificarlo. Por eso **no se ha tocado `agente`**.

Todo lo que corresponde a `agente` (artefacto instalable, SDK, contratos, allowlist y documentación de integración) se ha copiado en la carpeta [`handoff-agente/`](handoff-agente/) de este repositorio. **Claude debe mover/aplicar ese contenido en `agente`** siguiendo este documento y los handoffs enlazados.

No hay cambios aplicados en `agente`: todo lo de `handoff-agente/` es material de transferencia y handoff.

## Contenido de `handoff-agente/`

| Ruta | Contenido |
|---|---|
| `artifacts/` | Tarballs `0.1.0-alpha.5` a `0.1.0-alpha.10` con sus manifiestos de instalación y SHA256. **Usar alpha.10** (última); alpha.5 a alpha.9 quedan para rollback. |
| `sdk/` | Código fuente completo del SDK TypeScript (`typescript/` sin `node_modules` ni `dist`): contratos, `capability-package.ts`, `client.ts`, scripts de procedencia/empaquetado y tests existentes. |
| `docs/ethical_hacking/` | Campaña C8, auditoría cruzada, MT01/MT02/MT03, evidencia alpha.5 y avance alpha.6/alpha.7, más el pentester autónomo, la validación ofensiva en laboratorio, el laboratorio adversarial sintético y su inventario (2026-12-29/30). |
| `docs/integration/` | `PATCHSET-AGENTE.md`, `PATCHSETS-2026-11-18.md`, auditoría y handoff de instalación en Agente. |
| `docs/capability-export-c8/` | MT01–MT10 y revalidación del padre sobre exportación de capacidades. |
| `integration/` | Candidato y pruebas de consumidor de `capability-export-c8`. |
| `host_bridge.py` | Copia de `agntia_ciberseguridad/host_bridge.py` con la allowlist de 45 IDs C8 a permisos hijo. |
| `MANIFEST.json` | Metadatos del handoff, artefacto alpha.10 e inventario con hashes de todos los archivos. |
| `SHA256SUMS` | Hashes de todos los archivos de esta carpeta. |
| `COMMITS.txt` | Lista de commits de la rama respecto a `origin/main`. |

El código y la documentación completos viven en la rama `campaign/pentest-autonomo-20261229` de `agntia-ciberseguridad`. La carpeta es la copia de transferencia para `agente`; si se cambia algo en el hijo, hay que actualizarla.

## Artefacto principal (alpha.10)

- Archivo: `handoff-agente/artifacts/agntia-ciberseguridad-0.1.0-alpha.10.tgz`
- Tamaño: 43758 bytes
- SHA256: `2baef2b64df95e438d155b80a8021d0cfa2b31e4f742da7280621cd0b00789b1`
- Paquete: `@agntia/ciberseguridad` versión `0.1.0-alpha.10`
- Capacidades C8: **45** (10 iniciales + 12 en alpha.6 + 10 en alpha.7 + 6 del pentester en alpha.8 + 2 de validación en alpha.9 + 5 de laboratorio adversarial en alpha.10)
- Procedencia (`content_digest`): `2d535ba6f6e88967f40de93cd32bb9cd39c7371d49426622d0711c471c5fc4f1`
- `source_sha` del manifiesto: `e79f55124f8cf134ba1b53cda43b3db81b3d9dd3`
- Manifiesto de instalación: `handoff-agente/artifacts/agntia-ciberseguridad-0.1.0-alpha.10.install-manifest.json`

Verificar antes de fijar el pin:

```bash
cd handoff-agente
sha256sum -c SHA256SUMS
sha256sum artifacts/agntia-ciberseguridad-0.1.0-alpha.10.tgz
```

## Qué debe hacer Claude en `agente`

1. Trabajar en una rama de campaña de `agente` (por ejemplo `campaign/cyber-c8`); **no tocar `main`** ni desplegar sin aceptación del owner.
2. Leer y seguir, en este orden:
   - [`docs/ethical_hacking/MT03-HANDOFF-AGENTE.md`](handoff-agente/docs/ethical_hacking/MT03-HANDOFF-AGENTE.md)
   - [`docs/ethical_hacking/PENTEST-AUTONOMO-2026-12-29.md`](handoff-agente/docs/ethical_hacking/PENTEST-AUTONOMO-2026-12-29.md) (motor de pentest, frontera del LLM, validación de laboratorio, alpha.9 y pendientes)
   - [`docs/ethical_hacking/VALIDACION-OFENSIVA-LAB-2026-12-29.md`](handoff-agente/docs/ethical_hacking/VALIDACION-OFENSIVA-LAB-2026-12-29.md) (validación ofensiva controlada sin red ni credenciales reales, con revisión humana obligatoria)
   - [`docs/ethical_hacking/PENTEST-ADVERSARIAL-LAB-2026-12-30.md`](handoff-agente/docs/ethical_hacking/PENTEST-ADVERSARIAL-LAB-2026-12-30.md) (catálogo adversarial sintético, escenarios, cadenas, cobertura y memoria de decisiones; alpha.10)
   - [`docs/ethical_hacking/INVENTARIO-CAPACIDADES-2026-12-29.md`](handoff-agente/docs/ethical_hacking/INVENTARIO-CAPACIDADES-2026-12-29.md) (tabla por ID con impl/test/pack/inst/auth/from_agent/autón)
   - [`docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md`](handoff-agente/docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md) (secciones 1–7: reconciliación, alpha.6, alpha.7, pendientes y rollback)
   - [`docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md`](handoff-agente/docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md) (matriz de capacidades y handoff)
   - [`docs/integration/PATCHSET-AGENTE.md`](handoff-agente/docs/integration/PATCHSET-AGENTE.md)
   - [`docs/capability-export-c8/MT10-HANDOFF-A08-INSTALACION-ACTIVACION-ROLLBACK.md`](handoff-agente/docs/capability-export-c8/MT10-HANDOFF-A08-INSTALACION-ACTIVACION-ROLLBACK.md)
3. Verificar el artefacto y fijarlo: copiar el tarball alpha.10, el manifiesto y el SHA256 al `vendor/` o ubicación que use `agente`; ejecutar `verify_artifact.py` e `install_manifest.py check` con los scripts del hijo antes de fijar `@agntia/ciberseguridad` a `0.1.0-alpha.10` en `package.json` y lock.
4. Integrar con una sola factoría (`createCyberCapabilityPackage`) y puertos confiables del servidor, nunca desde el modelo:
   - registro C8 real de las capacidades verificadas;
   - puertos tipados con fallo cerrado (`SECURITY_HOST_PORT_UNAVAILABLE`);
   - identidad, tenant, actor, grant, aprobación, `idempotencyKey`, receipt y reconciliación;
   - `API` y `worker` con la misma composición;
   - event-relay y cognition-adapter sobre el bus/memoria canónicos, sin memoria paralela ni kernel/runtime duplicados;
   - SOPs componibles para Pedro/LAIA.
5. No inventar endpoints ni permisos. No declarar PASS sin ejecutar. Mantener `production_enabled=false` hasta aceptación del owner y revisión independiente.

## Capacidades y estado real

- **45 capacidades empaquetadas y verificadas en el hijo** (alpha.10):
  - Lecturas y evaluación: `security.assets.read`, `security.findings.read`, `security.jobs.read`, `security.configuration.evaluate`, `security.asset.read`, `security.grant.read`, `security.snapshot.read`, `security.findings.history.read`, `security.report.read`, `security.audit.integrity.read`, `security.budget.read`, `security.governance.sources.read`, `security.agent.manifests.read`.
  - Acciones gobernadas: `security.audit.preview`, `security.audit.submit`, `security.scan.secrets`, `security.scan.dependencies`, `security.scan.source`, `security.scan.container`, `security.fraud.message.evaluate`, `security.incident.open`, `security.remediation.propose`, `security.report.generate`, `security.evidence.read`, `security.metrics.read`, `security.notes.propose`, `security.assets.register`, `security.incident.timeline.read`, `security.privacy.review`, `security.privacy.breach.prepare`, `security.findings.triage`, `security.job.cancel`.
  - Pentester estático autónomo (alpha.8): `security.pentest.plan`, `security.pentest.submit`, `security.pentest.status.read`, `security.pentest.retest`, `security.pentest.notebook.read`, `security.pentest.decide`. El modelo propone una acción cerrada; el servidor la valida contra su estado (`decide`, sin efectos) y el host llama a la capacidad indicada en `next_call`. Nada ejecuta explotación ni pruebas activas.
  - Validación ofensiva controlada en laboratorio (alpha.9): `security.pentest.validation.propose` y `security.pentest.validation.execute`. La propuesta exige `lab_mode` y activo en allowlist; otro humano revisa con evidencia revisada y solo un humano autorizado ejecuta sondas puras sobre el snapshot sintético, sin red externa, sin credenciales reales y sin ejecutar código del activo. Resultado `synthetic_lab_only`; nunca confirma explotación en producción. Aprobación humana obligatoria en servidor.
  - Laboratorio adversarial sintético (alpha.10): `security.pentest.attack.catalog.read` (catálogo declarativo de 6 técnicas y 3 escenarios), `security.pentest.lab.run.propose` y `security.pentest.lab.run.execute` (escenarios sintéticos cerrados con revisión humana separada; sin red activa ni exploits), `security.pentest.coverage.read` (cobertura parcial e impacto) y `security.pentest.decision.record` (memoria canónica de decisiones con hashes, sin texto del modelo). `pentest/status` añade `attack_chains`, `lab_active.runs` y `decision_memory`. Ninguna capacidad confirma explotación en producción.
- En `agente` falta el registro C8 real, los puertos contra el servicio Python, bootstrap, event-relay/cognition, SOPs y E2E. **Todo lo de `agente` está pendiente**; en el hijo solo hay contrato, empaquetado y pruebas previas.
- Bloqueos que siguen vigentes (no forzar):
  - `security.compliance.evaluate`: catálogo legal con `review_valid_until: 2026-12-10` vencido; requiere revisión humana y fuentes fechadas.
  - `security.sbom.generate`: no hay ruta API que exponga SBOM/resultado de job.
  - `security.lab.*`: `adversarial_lab` es paquete separado; no importar en middleware.
  - `security.incident.plan` / `security.recovery.plan`: `recovery.py` es lab-only y no tiene ruta HTTP.
- Pendiente del owner: ejecutar suites Python/SDK y CI, revisión independiente, licencia/DPA y aceptación.

## Evidencia reciente del hijo

En esta campaña solo se ejecutaron comprobaciones de foco (no suites completas ni CI), además de build, procedencia, empaquetado y validadores:

| Comprobación | Resultado |
|---|---|
| `python3 -m unittest tests.integration.test_pentest_attack_lab tests.integration.test_pentest_lab_validation tests.integration.test_pentest_campaign tests.unit.test_host_bridge` | 35 tests OK (9 nuevos + 26 existentes) |
| `python3 scripts/validate_foundation.py` | PASS (386 ficheros markdown) |
| `cd typescript && npm run build` | exit 0 |
| `node --test --test-isolation=none test/capability-package.test.mjs test/client.test.mjs` | 22 pass, 1 skip (live contract) |
| `npm run provenance:check` | PASS; digest `2d535ba6f6e88967f40de93cd32bb9cd39c7371d49426622d0711c471c5fc4f1` |
| `pack.mjs` (dos veces) | mismo SHA256 `2baef2b64df95e438d155b80a8021d0cfa2b31e4f742da7280621cd0b00789b1`; 43758 bytes |
| `node typescript/scripts/verify-consumer.mjs downloads/agntia-ciberseguridad-0.1.0-alpha.10.tgz 2baef2b6...` | `{"consumer":"PASS","externalDigestVerified":true,...}`; exit 0 |
| `install_manifest.py check` sobre alpha.10 | PASS; `source_sha = e79f55124f8cf134ba1b53cda43b3db81b3d9dd3` |
| `verify_artifact.py` sobre alpha.10 | `artifact_verification: PASS`; todos los checks `true` |
| Smoke de `typescript/dist/capability-package.js` | versión `0.1.0-alpha.10`, 45 capacidades, IDs de manifiesto = ejecutores |

No se han ejecutado las suites completas Python/SDK ni CI ni escáneres reales. El owner debe reejecutarlas y probar la integración real de cada puerto en `agente`.

## Commits clave

- `e79f55124f8cf134ba1b53cda43b3db81b3d9dd3` — alpha.10: catálogo adversarial sintético, escenarios, cadenas, cobertura y memoria de decisiones (45 capacidades).
- `8d23b7bc76a652e0b335f1b1224f67d6cb1e4d0d` — alpha.9: 2 capacidades C8 de validación de laboratorio (40).
- `3a261e5` — validación ofensiva controlada en laboratorio sintético (middleware y tests).
- `bbecbe174fea20380c9f4cf7280624651ee9c30f` — alpha.8: frontera del LLM y 6 capacidades de pentest (38).
- `fc12fe174f17ea363a13380ab0198a5bb7d5e367` — motor de pentest estático e inventario.
- `e7033447ab08134b7585ceb4397cac73085f18ed` — handoff para Claude.
- `1c6213395075a37a1066a7eb9700d75a6bf1ece8` — alpha.7: 32 capacidades.
- `c25a4339d5a3599c967f3daa4879c0871ad78383` — documentación alpha.7 y evidencia.
- `afb961f4d57bd2cd02b734579b1078b94eadaacd` — alpha.6: 22 capacidades.
- `93298774d6e8bf233f211cb758a8a8a6a1415a17` — reconciliación y evidencia alpha.6.
- `c52a251`, `dbbd5f8`, `0c69773`, `78ad335`, `f81f21c` — merges de reconciliación de ramas.
- Base de la campaña: `207ab68` sobre `origin/main` `d9e1015`.
- Lista completa en `handoff-agente/COMMITS.txt`.
