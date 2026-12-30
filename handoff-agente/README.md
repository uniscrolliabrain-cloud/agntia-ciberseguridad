# Carpeta de handoff para Agente

Esta carpeta contiene todo lo que el repositorio hijo `agntia-ciberseguridad` tiene preparado para el repositorio padre `agente`.

El handoff principal está en [`../HANDOFF-CLAUDE.md`](../HANDOFF-CLAUDE.md). Léelo antes de mover nada.

Resumen:
- No se ha modificado `agente`; no hay acceso de escritura a ese repositorio desde este entorno.
- Todo lo necesario para la integración está copiado aquí y en la rama `campaign/claude-handoff-20261229` de `agntia-ciberseguridad`.
- Claude debe llevar este contenido a una rama de campaña de `agente` (nunca a `main` sin aceptación del owner).

Contenido:
- `artifacts/` → alpha.10 (usar), alpha.9 a alpha.5 (rollback), con manifiestos y SHA256.
- `sdk/` → fuente del SDK TypeScript (sin `node_modules` ni `dist`).
- `docs/ethical_hacking/` → campaña C8, MT01–MT03, evidencia, avance alpha.6/alpha.7, pentester autónomo (motor, frontera del LLM, alpha.8 e inventario), validación ofensiva en laboratorio (alpha.9) y laboratorio adversarial sintético (alpha.10).
- `docs/integration/` → patchsets y handoffs de integración con Agente.
- `docs/capability-export-c8/` → MT01–MT10 y revalidación del padre.
- `integration/` → candidato y pruebas de consumidor C8.
- `host_bridge.py` → allowlist de 45 IDs C8 a permisos hijo.
- `MANIFEST.json` → metadatos del handoff e inventario con hashes.
- `SHA256SUMS` → verificación de integridad de esta carpeta.
- `COMMITS.txt` → commits de la rama respecto a `origin/main`.

Verificación rápida:

```bash
cd handoff-agente
sha256sum -c SHA256SUMS
```
