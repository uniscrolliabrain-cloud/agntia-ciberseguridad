# Post-MT10 — Revalidación de handoff contra main actualizado
Fecha 2026-12-11 UTC. Estado HANDOFF_REVALIDATED_STATIC / SYNTHETIC_CI_PASS / NO_GO cliente.
No es MT11 ni nueva campaña. Preserva MT06–MT10 y el código ya entregado.
 
## 1. Referencias verificadas
- Padre certificado sintéticamente en MT10: a3def598a81fa249099e3dd7b7308de00fd20ca3.
- Padre main consultado hoy: d5cb375cac2804f620bc09340081599b6a0c8298.
- Compare: 49 commits ahead, 0 behind, 113 archivos cambiados.
- Hijo main: 5b89e624051d04f7416b4b1b4c8d673ea5bff402.
- Handoff rama antes de este informe: 05d75e2b7ab97714f9e117c8a94aca86b990b93d.
- Código ensayado: 688794edd2e16aaaca62a72d75dd9c9e44f80554.
- MT06 ya contiene 19 fichas, 49 operaciones candidatas y 2 lab excluidas;
  MT07–MT10 publicados. No sobrescribir ni duplicar procedimientos.
 
## 2. Contratos y piezas comprobadas por blob SHA
Se compararon dos árboles Git recursivos no truncados, por ruta y blob SHA.
18 de las 20 rutas seleccionadas son idénticas.
 
| Ruta | Estado |
|---|---|
| packages/domain/src/capability-package.ts | idéntico |
| packages/domain/src/capability.ts | idéntico |
| packages/domain/src/sop.ts | idéntico |
| packages/domain/src/operation-proposal.ts | idéntico |
| apps/server/src/engine/authority/contract.ts | idéntico |
| apps/server/src/engine/security-v2/sdk-adapter.ts | idéntico |
| apps/server/src/engine/security-v2/contracts.ts | idéntico |
| apps/server/src/engine/security-v2/event-relay.ts | idéntico |
| apps/server/src/engine/capabilities/registry.ts | idéntico |
| apps/server/src/engine/capabilities/child-bindings.ts | idéntico |
| apps/server/src/engine/execution/capability-runner.ts | idéntico |
| apps/server/src/engine/execution/outcome.ts | idéntico |
| apps/server/src/engine/execution/sop-fence.ts | idéntico |
| apps/server/src/engine/execution/pattern-catalog.ts | idéntico |
| apps/server/src/engine/execution/pattern-compiler.ts | idéntico |
| package.json | idéntico |
| pnpm-lock.yaml | idéntico |
| vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz | idéntico |
| apps/server/src/engine/sop-executor.ts | cambiado |
| apps/server/src/app.ts | cambiado |
 
Diff directo de las dos rutas cambiadas:
- SOPExecutor: acepta TEXT_MESSAGE_CHUNK además de TEXT_MESSAGE_CONTENT en
  stream de LLM; no cambia el camino gobernado cyber ni su valla.
- app.ts: cambios de identidad explícita de aprobador, estado de Observer,
  founder-only Code, hilos de automatización y stores con tenant. No aparece
  montaje de CyberSdkBridge ni CyberEventRelay ni loader C8 en el diff.
  La exigencia de identidad activa y explícita de aprobador refuerza el
  requisito de B2/B4/B7: no usar fallback legacy ni inferir humanidad.
- A07 y A08 conservan alcance técnico; su pauta final ahora permite integración
  directa tras certificar según coordinación, sin despliegue no autorizado.
  No constituye autorización de integración de esta rama por nuestra cuenta.
- C7 sigue sin admitir IDs security.* en enum/valla actuales de main.
  C8 y SDK/lock permanecen idénticos. No se acredita avance de A07/A08
  en ramas ajenas no revisadas. El nuevo harness empresarial MT05 observado
  declara capabilityMode legacy: no reemplaza la prueba gobernada C1.
 
El resultado estático no demuestra que todos los cambios transitivos sean
compatibles ni reemplaza retest con SHA actualizado. No cambiar el pin del
harness sin repetir evidencia: conservar el SHA original acreditado en MT10.
 
## 3. Cierre del estado pendiente de CI de MT10
Consultado endpoint Actions filtrado por SHA exacto del código 688794ed.
Siete runs retornados, todos completed/success:
 
| Workflow | Run |
|---|---:|
| Foundation runtime | 48593942560 |
| Synthetic release artifacts | 48593942528 |
| Private observability contracts | 48593942461 |
| Dependency audit | 48593942466 |
| Documentation foundation | 48593942678 |
| Offline scanner contracts | 48593942460 |
| Scoped observability browser | 48593942491 |
 
Se confirma 7/7 workflows verdes del SHA de código final, incluido release
sintético Windows/Ubuntu posterior al fallo histórico de Docker. Enlaces:
- https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48593942560
- https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48593942528
 
MT10 registra 26 ejecuciones PASS (12 candidato + 7 SDK alpha.2 + 7 alpha.3,
19 casos únicos). En este turno se verificó estado de runs por API, no se
releyeron logs de cada caso ni se ejecutaron nuevos tests. Los 26 PASS siguen
siendo evidencia sintética del SHA padre original, no certificación productiva.
 
## 4. Siguiente punto de integración, sin duplicar campañas
1. A07 entrega C7 y prueba gobernada; A08 registra solo tres IDs iniciales,
   mantiene B2/B3/B4/B7 y resuelve B5 empaquetado. Seguir orden del plano.
2. Productor A08 revalida contrato, versión, manifest, claim-scope, autoridad,
   outcome y relé con main vigente en su momento. Repetir consumidor con
   pin actualizado cuando coordine la integración; después C1 E2E dos empresas.
3. Activar exclusivamente entorno sintético autorizado, nunca cliente real
   sin release gates/owner/revisión independiente. Conservar rollback MT10.
 
Conclusión: handoff vigente como diseño y candidato de fuente; no hay
regresión estática en contratos inspeccionados. B1–B7 no se cierran por CI.
No se modifica main del hijo, repo padre, manifests, permisos, release,
runtime, ni las otras ramas. No se realiza merge, deploy o activación.
