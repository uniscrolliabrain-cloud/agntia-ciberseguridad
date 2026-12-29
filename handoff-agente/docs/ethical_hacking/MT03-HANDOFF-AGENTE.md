> **ACTUALIZACIÓN 2026-12-29 — pentester autónomo y alpha.9.** 8 rutas de pentest estático (motor, frontera del LLM `notebook`/`decide` y validación ofensiva controlada en laboratorio con revisión humana); paquete C8 `0.1.0-alpha.9` con 40 capacidades. Ver [PENTEST-AUTONOMO-2026-12-29.md](PENTEST-AUTONOMO-2026-12-29.md) e [INVENTARIO-CAPACIDADES-2026-12-29.md](INVENTARIO-CAPACIDADES-2026-12-29.md).

> **ACTUALIZACIÓN 2026-12-29 — handoff para Claude.** Todo el material para mover a `agente` está copiado en [`handoff-agente/`](../../handoff-agente/) de este repositorio (artefacto alpha.9, SDK, docs y allowlist). Como no se puede escribir en `agente`, Claude debe llevar ese contenido a una rama de campaña del padre. Ver [`HANDOFF-CLAUDE.md`](../../HANDOFF-CLAUDE.md). `agente` sigue sin modificar.
>
> **ACTUALIZACIÓN 2026-12-28 — CYBER-C8 ejecutado parcialmente.** Handoff concreto, puertos, SOPs, evidencia y rollback en [CYBER-C8-EJECUCION-2026-12-28.md](CYBER-C8-EJECUCION-2026-12-28.md). No se modificó el padre ni se desplegó.
>
> **ACTUALIZACIÓN 2026-12-28 — campaña Freebuff.** Handoff alpha.7 con 32 capacidades, reconciliación de ramas y pendientes en [FREEBUFF-AVANCE-2026-12-28.md](FREEBUFF-AVANCE-2026-12-28.md). El padre sigue sin modificar; sin tests/CI ejecutados.

# MT03 — Handoff ejecutable para Agente
Estado: especificación de integración; no se ha modificado padre ni ejecutado CI.
## Prompt para agente de coding
Lee íntegramente docs/ethical_hacking/ del hijo, en especial campaña original, auditoría cruzada y MT01/02/03. Trabaja primero en rama campaign/cyber-c8 del hijo y después rama homónima del padre (crear si no existe; no sobrescribir). Fija SHAs, inventaría y reutiliza código. Implementa deltas de MT02 por orden, conserva gates y reporta bloqueos. No tocar main ni desplegar. No introducir kernel/runtime/memoria paralelos. No habilitar pruebas activas externas. Entrega commits, tests, artefactos y handoff verificable.
## Padre: secuencia concreta
1. Revisar package.json, vendor/dogfooding-02, apps/server/src/engine/capabilities/{cyber-package,final-child-packages}.ts y security-v2/{capabilities,sdk-adapter,contracts,event-relay,cognition-adapter}.ts. Localizar consumidores reales, registry y bootstrap API/worker.
2. Verificar release hijo, tarball, SHA256, provenance, manifestDigest canónico C8, lock y exports. Actualizar pin en rama padre. Una factoría nativa; migrar legacy solo con prueba de paridad y rollback.
3. Conectar trusted ports al servicio hijo por origen permitido, credenciales server-only y timeout. Reutilizar CyberSdkBridge; validar identidad, owner, tenant, actor, agente, revisión, grant y receipt. Extender puertos tipados según efectos, nunca transporte genérico. Claim durable, at-most-once donde corresponda, reconciliación unknown, revocación y parada. API y worker misma composición.
4. Registrar solo capacidades verificadas; semantic bindings explícitos. Sin puerto, grant o aprobación devolver denied/unavailable antes del despacho. No inferir permisos por nombre Pedro/LAIA.
5. Conectar event-relay y cognition-adapter a bus/memoria existentes; ACK, deduplicación, redacción, correlación y autorización. No memorizar secretos ni payload sensible por defecto.
6. SOPs componibles: auditoría propia, consulta hallazgos, compliance, fraude, incidentes, reparación propuesta, laboratorio sintético e informe. Slow propone, Kernel decide, Runtime ejecuta, Fast comunica estado real. Reutilizar UI: activos permitidos, aprobación, progreso, cancelación, hallazgos, evidencias, informe.
## Matriz E2E
| Petición | Resultado esperado |
|---|---|
| Audita mi repositorio autorizado | preflight, aprobación según política, job, hallazgos y receipt |
| Consulta vulnerabilidades | lectura delegada y minimizada |
| Evalúa configuración | resultado offline claramente identificado |
| Revisa correo sospechoso | señales, incertidumbre, sin envío |
| Evalúa preparación normativa | brechas y fuentes, no certificado |
| Propón reparación | diff privado, revisión, no deploy |
| Evalúa agentes en laboratorio | escenario sintético aislado, evidencia |
| Genera informe | referencias verificables y cobertura |
| Activo sin autorización / grant revocado | denegación sin efecto |
| Timeout después de despacho | unknown, reconciliación, no duplicación |
## Gate final
Por ID: contrato + código + artefacto + registro + puerto + SOP + pruebas + receipt + observabilidad + E2E. Ejecutar build/typecheck/tests/gates existentes según repo, registrar comandos y resultados reales. Piloto propio autorizado primero offline. Revisar seguridad, rollback, riesgos residuales y aceptación owner. Si falla, bloquear capacidad y conservar resto. No certificar cumplimiento legal ni disponibilidad comercial automáticamente.
## Segunda iteración
Contrastar commits y resultados con matriz MT01; cerrar pendientes de inventario, comprobar activación real y métricas; priorizar fallos de autorización, fuga, duplicación y resultados ficticios. Solo entonces decidir ampliaciones.
