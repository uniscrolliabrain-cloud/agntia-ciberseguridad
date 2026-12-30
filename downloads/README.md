# Descarga de documentación y campaña

El ZIP contiene el snapshot de archivos versionados antes de añadir esta carpeta de descargas: README, documentación, configuración, investigación y validadores. No incluye .git, datos privados, runtime de protección implementado ni el propio directorio downloads.

[Descargar ZIP](agntia-ciberseguridad-documentacion-7-dias-2026-11-10.zip) y [SHA256](agntia-ciberseguridad-documentacion-7-dias-2026-11-10.zip.sha256). El EXPORT-MANIFEST.json interno enumera rutas/hashes y el árbol de fuente previo al empaquetado.

El archivo es reproducible mediante scripts/create_handoff_zip.py desde un checkout versionado; no es un instalador de SOC o middleware activo. Consultar GitHub/main para el SHA final de publicación, que incluye este artefacto.

## Artefacto C8 alpha.5

- `agntia-ciberseguridad-0.1.0-alpha.5.tgz` (SHA256 `7342c1c2e65899d114186e487d1228ca238479767317d6247a165626c172574e`)
- `agntia-ciberseguridad-0.1.0-alpha.5.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.5.tgz.sha256`

Evidencia y límites en [docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md](../docs/ethical_hacking/CYBER-C8-EJECUCION-2026-12-28.md). No es producción ni está integrado en Agente.

## Artefacto C8 alpha.6

- `agntia-ciberseguridad-0.1.0-alpha.6.tgz` (SHA256 `a3bd9c485180ca1b23956dda62f7de5a0f9ba4dfd3f5e1c1389d9e5cb3ed53eb`, 29045 bytes)
- `agntia-ciberseguridad-0.1.0-alpha.6.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.6.tgz.sha256`

Contiene 22 capacidades C8 y la exportación `./code-projections`; procedencia `d6d3c04cdf875dee6133cfce5495f5070096b2b8c0be14f956cab297ff066c99`. Evidencia, reconciliación y pendientes en [docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md](../docs/ethical_hacking/FREEBUFF-AVANCE-2026-12-28.md). No es producción ni está integrado en Agente; el artefacto alpha.5 se conserva.

## Artefacto C8 alpha.7

- `agntia-ciberseguridad-0.1.0-alpha.7.tgz` (SHA256 `1728a19058403ca2fc16f2daa0751f5f7d24ab195c20c610320ecbcd423e597f`, 33686 bytes)
- `agntia-ciberseguridad-0.1.0-alpha.7.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.7.tgz.sha256`

Contiene 32 capacidades C8 (10 nuevas sobre rutas existentes: activo, grant, snapshot, historial de hallazgo, informe, integridad de auditoría, presupuesto, fuentes legales fechadas y manifiestos de agente, más cancelación de job con aprobación); procedencia `d109a9bb7eed03d0f86ab8bfaff878228d71773be57cfdb1cab8dc1eac36df9b`; `source_sha = 1c6213395075a37a1066a7eb9700d75a6bf1ece8`. Se conservan alpha.5 y alpha.6. No es producción ni está integrado en Agente.

## Artefacto C8 alpha.8

- `agntia-ciberseguridad-0.1.0-alpha.8.tgz` (SHA256 `25f2cf863cb7ea7a701a8a9118c69ad01b5bb73ddff2158d7a3df8c53ea060d5`, 38731 bytes)
- `agntia-ciberseguridad-0.1.0-alpha.8.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.8.tgz.sha256`

Contiene 38 capacidades C8: las 32 de alpha.7 más el pentester estático autónomo (`security.pentest.plan`, `security.pentest.submit`, `security.pentest.status.read`, `security.pentest.retest`, `security.pentest.notebook.read` y `security.pentest.decide`); procedencia `fc5966b704633f50cfb6233f98250dade02a47f1e08eb660b4cc2547f1a394f6`. Evidencia y límites en [docs/ethical_hacking/PENTEST-AUTONOMO-2026-12-29.md](../docs/ethical_hacking/PENTEST-AUTONOMO-2026-12-29.md). Se conservan alpha.5, alpha.6 y alpha.7. No es producción ni está integrado en Agente; ninguna capacidad ejecuta explotación.

## Artefacto C8 alpha.9

- `agntia-ciberseguridad-0.1.0-alpha.9.tgz` (SHA256 `8d5f7a53eb8bf76a8be437c09dd10f8329e2fcca00ab49299fe52c271eacf093`, 40631 bytes)
- `agntia-ciberseguridad-0.1.0-alpha.9.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.9.tgz.sha256`

Contiene 40 capacidades C8: las 38 de alpha.8 más la validación ofensiva controlada en laboratorio autorizado (`security.pentest.validation.propose` y `security.pentest.validation.execute`, con aprobación humana obligatoria en servidor y sondas puras sin red ni credenciales reales); procedencia `3f718bf76eab800adbb7dc6e6e1cfcfceea135291d654d11056b96b6817b926c`; `source_sha = 8d23b7bc76a652e0b335f1b1224f67d6cb1e4d0d`. Evidencia y límites en [docs/ethical_hacking/VALIDACION-OFENSIVA-LAB-2026-12-29.md](../docs/ethical_hacking/VALIDACION-OFENSIVA-LAB-2026-12-29.md). Se conservan alpha.5, alpha.6, alpha.7 y alpha.8. No es producción ni está integrado en Agente; ninguna capacidad ejecuta explotación en producción.

## Artefacto C8 alpha.10

- `agntia-ciberseguridad-0.1.0-alpha.10.tgz` (SHA256 `2baef2b64df95e438d155b80a8021d0cfa2b31e4f742da7280621cd0b00789b1`, 43758 bytes)
- `agntia-ciberseguridad-0.1.0-alpha.10.install-manifest.json`
- `agntia-ciberseguridad-0.1.0-alpha.10.tgz.sha256`

Contiene 45 capacidades C8: las 40 de alpha.9 más el catálogo adversarial sintético (`security.pentest.attack.catalog.read`), los escenarios de laboratorio con aprobación humana (`security.pentest.lab.run.propose` y `security.pentest.lab.run.execute`), la cobertura parcial e impacto (`security.pentest.coverage.read`) y la memoria canónica de decisiones (`security.pentest.decision.record`); procedencia `2d535ba6f6e88967f40de93cd32bb9cd39c7371d49426622d0711c471c5fc4f1`; `source_sha = e79f55124f8cf134ba1b53cda43b3db81b3d9dd3`. Evidencia y límites en [docs/ethical_hacking/PENTEST-ADVERSARIAL-LAB-2026-12-30.md](../docs/ethical_hacking/PENTEST-ADVERSARIAL-LAB-2026-12-30.md). Se conservan alpha.5 a alpha.9. No es producción ni está integrado en Agente; no hay red activa, exploits ni credenciales reales, y ninguna capacidad confirma explotación en producción.
