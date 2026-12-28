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
