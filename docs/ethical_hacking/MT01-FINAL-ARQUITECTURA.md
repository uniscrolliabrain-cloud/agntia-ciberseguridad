> **ACTUALIZACIÓN 2026-12-28 — CYBER-C8 ejecutado parcialmente.** Inventario real, cambios, pruebas, bloqueos y handoff en [CYBER-C8-EJECUCION-2026-12-28.md](CYBER-C8-EJECUCION-2026-12-28.md). Artefacto alpha.5 verificado en el hijo; integración en Agente BLOCKED. Nada de lo siguiente se declara terminado.
>
> **ACTUALIZACIÓN 2026-12-28 — campaña Freebuff.** Reconciliación de ramas y ampliación a alpha.6 (22 capacidades) en [FREEBUFF-AVANCE-2026-12-28.md](FREEBUFF-AVANCE-2026-12-28.md); sin tests/CI ejecutados y sin tocar `main` ni `agente`.

# MT01 — Arquitectura y reconciliación
Estado: cierre documental provisional; inventario exhaustivo y gates de ejecución pendientes. Leer auditoría cruzada, MT01-INVENTARIO-RECONCILIACION y campaña original del mismo directorio.
## Decisiones
Agente es autoridad de identidad, permisos, C8, SOP, runtime, memoria y UI. Hijo es motor especializado Python y SDK TS. Laboratorio es dominio aislado sintético. No crear segundo kernel. No duplicar factoría alpha.2/alpha.4; determinar consumidores antes de retirar legacy.
## Matriz de partida
| Superficie | Evidencia | Acción |
|---|---|---|
| assets/findings/jobs.read | SDK, factory, security-v2 | conservar IDs y cerrar wiring |
| configuration.evaluate | factory hijo, evaluación offline | ratificar registro y probar |
| notes.propose | install.py/config.py | comprobar implementación y efecto antes de exponer |
| auditPreview/submitAudit | typescript/src/client.ts | reutilizar protocolo de auditoría defensiva |
| policy/report | client.ts | adaptar a contratos C8 |
| governance/privacy.propose | governance/store.py | reutilizar persistencia y autorización |
| adaptadores Gitleaks/OSV/Semgrep/Trivy/SBOM | middleware | verificar disponibilidad y envolver jobs |
| incidentes/fraude/remediation/legal | governance | reutilizar motores, no prometer cobertura inexistente |
| laboratorio | adversarial_lab | solo escenarios sintéticos aislados |
| event-relay/cognition-adapter | padre security-v2 | comprobar wiring y ACK |
## Trabajo obligatorio antes de editar
Fijar HEAD de ambos repos, enumerar rutas, manifests, tests, exports y consumidores; verificar tarball alpha.4 y lock; localizar bootstrap API/worker y registro real. Para cada ID registrar source, packaged, installed, published, authorized, executed, certified por separado. Registrar evidencia SHA/ruta/símbolo/test. Si no existe prueba marcar NOT_RUN. Resolver discrepancias con owner. No inferir disponibilidad por nombre.
## Arquitectura
Chat → propuesta Slow → Kernel → claim runtime → executor C8 → puerto confiable → SDK → servicio hijo → job/receipt/evidence → bus padre → Fast. El modelo no elige credenciales, URL, shell ni grants. Identidad vigente y scope server-side, deny by default. Offline no equivale a inspección real. Operaciones externas activas fuera de alcance.
