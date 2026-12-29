# Handoff para Claude — pasar `agntia-ciberseguridad` a `agente`

Fecha: 2026-12-29.
Repositorio hijo: `uniscrolliabrain-cloud/agntia-ciberseguridad`.
Rama de entrega: `campaign/claude-handoff-20261229` (creada sobre `campaign/freebuff-avance-20261228`, que contiene 54 commits sobre `origin/main`).
`origin/main` del hijo permanece congelado en `d9e10155175ef56e6bbc7aba0d6ce1c632b2d0ff`.

## Situación

En este entorno no hay checkout ni permiso de escritura sobre el repositorio padre `uniscrolliabrain-cloud/agente`, y las reglas del proyecto prohíben modificarlo. Por eso **no se ha tocado `agente`**.

Todo lo que corresponde a `agente` (artefacto instalable, SDK, contratos, allowlist y documentación de integración) se ha copiado en la carpeta [`handoff-agente/`](handoff-agente/) de este repositorio. **Claude debe mover/aplicar ese contenido en `agente`** siguiendo este documento y los handoffs enlazados.

No hay cambios aplicados en `agente`: todo lo de `handoff-agente/` es material de transferencia y handoff.

## Contenido de `handoff-agente/`

| Ruta | Contenido |
|---|---|
| `artifacts/` | Tarballs `0.1.0-alpha.5`, `0.1.0-alpha.6` y `0.1.0-alpha.7` con sus manifiestos de instalación y SHA256. **Usar alpha.7** (última); alpha.5 y alpha.6 quedan para rollback. |
| `sdk/` | Código fuente completo del SDK TypeScript (`typescript/` sin `node_modules` ni `dist`): contratos, `capability-package.ts`, `client.ts`, scripts de procedencia/empaquetado y tests existentes. |
| `docs/ethical_hacking/` | Campaña C8, auditoría cruzada, MT01/MT02/MT03, evidencia alpha.5 y avance alpha.6/alpha.7. |
| `docs/integration/` | `PATCHSET-AGENTE.md`, `PATCHSETS-2026-11-18.md`, auditoría y handoff de instalación en Agente. |
| `docs/capability-export-c8/` | MT01–MT10 y revalidación del padre sobre exportación de capacidades. |
| `integration/` | Candidato y pruebas de consumidor de `capability-export-c8`. |
| `host_bridge.py` | Copia de `agntia_ciberseguridad/host_bridge.py` con la allowlist de 32 IDs C8 a permisos hijo. |
| `MANIFEST.json` | Metadatos del handoff, artefacto alpha.7 e inventario con hashes de todos los archivos. |
| `SHA256SUMS` | Hashes de todos los archivos de esta carpeta. |
| `COMMITS.txt` | Lista de commits de la rama respecto a `origin/main`. |

El código y la documentación completos viven en la rama `campaign/claude-handoff-20261229` de `agntia-ciberseguridad`. La carpeta es la copia de transferencia para `agente`; si se cambia algo en el hijo, hay que actualizarla.

## Artefacto principal (alpha.7)

- Archivo: `handoff-agente/artifacts/agntia-ciberseguridad-0.1.0-alpha.7.tgz`
- Tamaño: 33686 bytes
- SHA256: `1728a19058403ca2fc16f2daa0751f5f7d24ab195c20c610320ecbcd423e597f`
- Paquete: `@agntia/ciberseguridad` versión `0.1.0-alpha.7`
- Capacidades C8: **32** (10 iniciales + 12 en alpha.6 + 10 en alpha.7)
- Procedencia (`content_digest`): `d109a9bb7eed03d0f86ab8bfaff878228d71773be57cfdb1cab8dc1eac36df9b`
- `source_sha` del manifiesto: `1c6213395075a37a1066a7eb9700d75a6bf1ece8`
- Manifiesto de instalación: `handoff-agente/artifacts/agntia-ciberseguridad-0.1.0-alpha.7.install-manifest.json`

Verificar antes de fijar el pin:

```bash
cd handoff-agente
sha256sum -c SHA256SUMS
sha256sum artifacts/agntia-ciberseguridad-0.1.0-alpha.7.tgz
```

## Qué debe hacer Claude en `agente`

1. Trabajar en una rama de campaña de `agente` (por ejemplo `campaign/cyber-c8`); **no tocar `main`** ni desplegar sin aceptación del owner.
2. Leer y seguir, en este orden:
   - [`docs/ethical_hacking/MT03-HANDOFF-AGENTE.md`](handoff-agente/docs/ethical_hacking/MT03-HANDOFF-AGENTE.md)
   - [`docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md`](handoff-agente/docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md) (secciones 1–7: reconciliación, alpha.6, alpha.7, pendientes y rollback)
   - [`docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md`](handoff-agente/docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md) (matriz de capacidades y handoff)
   - [`docs/integration/PATCHSET-AGENTE.md`](handoff-agente/docs/integration/PATCHSET-AGENTE.md)
   - [`docs/capability-export-c8/MT10-HANDOFF-A08-INSTALACION-ACTIVACION-ROLLBACK.md`](handoff-agente/docs/capability-export-c8/MT10-HANDOFF-A08-INSTALACION-ACTIVACION-ROLLBACK.md)
3. Verificar el artefacto y fijarlo: copiar el tarball alpha.7, el manifiesto y el SHA256 al `vendor/` o ubicación que use `agente`; ejecutar `verify_artifact.py` e `install_manifest.py check` con los scripts del hijo antes de fijar `@agntia/ciberseguridad` a `0.1.0-alpha.7` en `package.json` y lock.
4. Integrar con una sola factoría (`createCyberCapabilityPackage`) y puertos confiables del servidor, nunca desde el modelo:
   - registro C8 real de las capacidades verificadas;
   - puertos tipados con fallo cerrado (`SECURITY_HOST_PORT_UNAVAILABLE`);
   - identidad, tenant, actor, grant, aprobación, `idempotencyKey`, receipt y reconciliación;
   - `API` y `worker` con la misma composición;
   - event-relay y cognition-adapter sobre el bus/memoria canónicos, sin memoria paralela ni kernel/runtime duplicados;
   - SOPs componibles para Pedro/LAIA.
5. No inventar endpoints ni permisos. No declarar PASS sin ejecutar. Mantener `production_enabled=false` hasta aceptación del owner y revisión independiente.

## Capacidades y estado real

- **32 capacidades empaquetadas y verificadas en el hijo** (alpha.7):
  - Lecturas y evaluación: `security.assets.read`, `security.findings.read`, `security.jobs.read`, `security.configuration.evaluate`, `security.asset.read`, `security.grant.read`, `security.snapshot.read`, `security.findings.history.read`, `security.report.read`, `security.audit.integrity.read`, `security.budget.read`, `security.governance.sources.read`, `security.agent.manifests.read`.
  - Acciones gobernadas: `security.audit.preview`, `security.audit.submit`, `security.scan.secrets`, `security.scan.dependencies`, `security.scan.source`, `security.scan.container`, `security.fraud.message.evaluate`, `security.incident.open`, `security.remediation.propose`, `security.report.generate`, `security.evidence.read`, `security.metrics.read`, `security.notes.propose`, `security.assets.register`, `security.incident.timeline.read`, `security.privacy.review`, `security.privacy.breach.prepare`, `security.findings.triage`, `security.job.cancel`.
- En `agente` falta el registro C8 real, los puertos contra el servicio Python, bootstrap, event-relay/cognition, SOPs y E2E. **Todo lo de `agente` está pendiente**; en el hijo solo hay contrato, empaquetado y pruebas previas.
- Bloqueos que siguen vigentes (no forzar):
  - `security.compliance.evaluate`: catálogo legal con `review_valid_until: 2026-12-10` vencido; requiere revisión humana y fuentes fechadas.
  - `security.sbom.generate`: no hay ruta API que exponga SBOM/resultado de job.
  - `security.lab.*`: `adversarial_lab` es paquete separado; no importar en middleware.
  - `security.incident.plan` / `security.recovery.plan`: `recovery.py` es lab-only y no tiene ruta HTTP.
- Pendiente del owner: ejecutar suites Python/SDK y CI, revisión independiente, licencia/DPA y aceptación.

## Evidencia reciente del hijo (sin suites de tests ni CI)

Según la instrucción del owner, en esta campaña no se ejecutaron suites de tests ni CI; solo comprobaciones de build, procedencia, empaquetado y validadores:

| Comprobación | Resultado |
|---|---|
| `cd typescript && npm run build` | exit 0 |
| `npm run provenance:check` | PASS; digest `d109a9bb7eed03d0f86ab8bfaff878228d71773be57cfdb1cab8dc1eac36df9b` |
| `npm run pack:deterministic -- --out ../downloads` (dos veces) | mismo SHA256 `1728a190...`; 33686 bytes |
| `node typescript/scripts/verify-consumer.mjs downloads/agntia-ciberseguridad-0.1.0-alpha.7.tgz 1728a190...` | `{"consumer":"PASS","externalDigestVerified":true,...}`; exit 0 |
| `install_manifest.py check` sobre alpha.7 | PASS |
| `verify_artifact.py` sobre alpha.7 | `artifact_verification: PASS`; checks `true` |
| `py_compile agntia_ciberseguridad/host_bridge.py` | OK |
| `validate_foundation.py` | PASS |
| Smoke de `typescript/dist/capability-package.js` | versión `0.1.0-alpha.7`, 32 capacidades, IDs de manifiesto = ejecutores |

No se han ejecutado en esta campaña las suites completas Python/SDK; su resultado previo (antes de alpha.7) fue 293 Python OK (8 skips Docker) y 21 SDK (19 pass, 2 skip). El owner debe reejecutarlas y probar las 10 capacidades nuevas, entradas cerradas, salidas malformadas, tenant/actor distinto y fallo sin puerto.

## Commits clave

- `1c6213395075a37a1066a7eb9700d75a6bf1ece8` — alpha.7: 32 capacidades.
- `c25a4339d5a3599c967f3daa4879c0871ad78383` — documentación alpha.7 y evidencia.
- `afb961f4d57bd2cd02b734579b1078b94eadaacd` — alpha.6: 22 capacidades.
- `93298774d6e8bf233f211cb758a8a8a6a1415a17` — reconciliación y evidencia alpha.6.
- `c52a251`, `dbbd5f8`, `0c69773`, `78ad335`, `f81f21c` — merges de reconciliación de ramas.
- Base de la campaña: `207ab68` sobre `origin/main` `d9e1015`.
- Lista completa en `handoff-agente/COMMITS.txt`.
