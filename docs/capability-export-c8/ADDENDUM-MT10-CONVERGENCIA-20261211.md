# Addendum MT10 — Reconciliación con convergencia del padre
2026-12-11 UTC. Estado HANDOFF_RECONCILED / SYNTHETIC_CI_PASS / NO_GO instalación real.
Hijo main 5b89e624051d04f7416b4b1b4c8d673ea5bff402; rama de campaña observada 05d75e2b7ab97714f9e117c8a94aca86b990b93d. Padre main observado d5cb375cac2804f620bc09340081599b6a0c8298. No repetir MT06–10: ya existen c7837741, 09cd6259, e134b24a, d1d8f2f9, 9d550d66 y confirmación 05d75e2b. Mantener el handoff original y sus pins reproducibles. Ninguna modificación del padre o de otras ramas.

## 1. Evidencia CI final confirmada por API
SHA de código 688794edd2e16aaaca62a72d75dd9c9e44f80554. Consultados los workflows por head_sha, siete completos success:
| Workflow | Run |
|---|---|
| Foundation runtime | 48593942560 |
| Dependency audit | 48593942466 |
| Documentation foundation | 48593942678 |
| Offline scanner contracts | 48593942460 |
| Scoped observability browser | 48593942491 |
| Private observability contracts | 48593942461 |
| Synthetic release artifacts | 48593942528 |
Se resuelve la reserva de MT10 §3.4 sobre 7/7. Los 26 PASS (12 unit + 7 SDK alpha.2 + 7 SDK alpha.3, 19 casos únicos) y 274 Python PASS/8 skip por entorno son evidencia registrada en MT09/10, no reejecución en este turno. No confundir CI del SHA anterior con el HEAD documental. El fallo Windows y el error anterior de modo TypeScript permanecen históricos. La CI no acredita producción.

## 2. Delta del padre
Comparación a3def598...d5cb375c: 49 commits, 113 ficheros reportados. A01 ha acreditado 21 capacidades según informe, incluido un SOP real por empresa en modo no gobernado; 32 SOPs empresariales individuales pendientes. A20 corrige llm_generate stream. B01 endurece autoridad, aprobadores, vinculación de revisiones, intento de dispatch, recuperación, cobertura de auditoría y tenant físico. No afirmar que esos cambios resuelvan B2/B3/B4/B7 del hijo. Releídos A07, sop.ts (enum cerrado, observado en main), sop-fence.ts (solo dos adaptadores runner y siete directos), sdk-adapter.ts, AG1/AG3, A01 y guías supervisor. No hay prueba aquí de C7/C8 instalado. El consumidor de MT09/10 sigue fijado a a3def598: retest contra nuevo pin requerido antes de promover; no editar harness original para ocultar el delta.

## 3. Propietarios actualizados
- AG1, plano/ag1-autoridad: C4/C5/C6/C7, runner, sop-executor y fence. A05 y A07 son las fronteras de identidad, autorización, outcome y ejecución gobernada. F2 disparadores no resuelto; no cron/evento por defecto.
- AG3, plano/ag3-capacidades: C1/C8, A08 y B06. Su pauta permite PS1–3 del cargador/registro/publicación sin SOP antes de A07; SOP instalado espera C7 en main. No tocar las ramas de otros agentes. Este documento es evidencia para supervisor/founder, no instrucción operativa directa.
- AG2 aporta C2/C3/C10, no entrenamiento de Pedro desde hijo.
- Catálogo BA de fase 3: supervisor prohíbe implementación antes de A01–A08 en main salvo aceptación designada; BA-100 backup sigue sin binding; los cinco microSOP 21.xx siguen partial/unmapped, no duplicarlos.

## 4. Precisiones de composición comprobadas hoy
- R01–03 entrada modelo cerrada, recurso fijado por servidor, grants separados, output bridge no contiene report_id ni job result_hash, R02 no da Finding/context completo para risk.effective. No fallback a listados globales. La ruta de SOP aún no puede compilar esos IDs.
- W03 snapshot_hash para W04 = manifest_hash (no content_hash), comprobar grant_revision viva y del manifiesto. Job blocked puede persistirse, reconciliation_required es terminal para worker, no resultado reconciliado. W06 report.id sí alimenta R11; filtros vacíos pueden ampliar a tenant, por tanto resolución de scope explícita.
- Reviews._approve/_verify_retest, no propose, verifica el retest requerido para verify_fixed. Propuesta no muta finding. W15 require_human y evidencia reviewed; contained exige executed_lab, excluido del candidato. No presentar contención real.
- candidate.mjs usa original validateCapabilityPackage, resolveInvocation y claimFetch. Solo source-only. Retiene outcome_unknown tras fallo del bridge, no genera receipt. El bridge de padre obtiene grant por identity/capability; resolver por claim y verificar recurso ANTES del POST sigue siendo responsabilidad de host, no basta projection posterior. No declarar empaquetado C8 terminado.

## 5. Próximo punto de unión
A08 debe recibir MT10 íntegro más este delta, confirmar nuevo pin, reutilizar contratos originales, certificar registro/activación de una empresa sintética y denegación de otra, resolución claim/recurso, permisos, efecto delegation.consume, receipts/replay/revocación, relé y rollback. A07/AG1 habilita los pasos gobernados. Mantener release gates y no activar cliente. No expandir a las 49 referencias candidatas ni nuevos SOPs durante este cierre.
No se ejecutaron nuevos tests ni se cambió código; comprobación API CI y lectura de fuentes. Decisión editorial: addendum separado para no reescribir evidencia histórica ni pisar trabajo de MT06–10 ya publicado. GO para revisión y retest en sandbox; NO_GO para instalación/activación real.
