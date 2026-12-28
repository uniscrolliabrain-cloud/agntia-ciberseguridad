# Campaña CYBER-C8 — Cierre de capacidades y operación desde Agente
Fecha: 2026-12-28. Estado: propuesta ejecutable, no implementada ni certificada.
Base: 2026-12-28-AUDITORIA-CRUZADA-AGENTE.md. Repos: agntia-ciberseguridad (motor especializado), agente (autoridad empresarial, C8, runtime, SOP, UI y cognición). No duplicar kernel, runtime, memoria, identidad ni motores existentes. Trabajar en ramas de campaña por repo; main congelado hasta revisión del owner. Este documento no concede autorización de ejecución.

## Objetivo y contrato transversal
Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. Pedro/LAIA usan capacidades tipadas, no shell ni HTTP arbitrarios. Deny by default, identidad server-side, tenant único sin eliminar aislamiento, aprobación según riesgo, scope explícito, revocación, idempotencia, receipts, auditoría, límites de tiempo/coste, cancelación, reconciliación de resultado incierto. No acciones sobre terceros sin autorización escrita verificable. Laboratorio exclusivamente sintético aislado, sin salida externa. No explotación autónoma de objetivos reales, persistencia ofensiva, extracción de credenciales ni evasión. Las pruebas activas externas quedan fuera de esta campaña; requieren proyecto y revisión separados.
Cada MT: inventario SHA/ruta/símbolo, delta mínimo, código y tests, evidencia reproducible, rollback, handoff, estado NOT_RUN/PASS/FAIL/BLOCKED. No declarar PASS sin ejecución. Reutilizar CI existente; no modificar main ni desplegar sin aceptación. IDs nuevos son candidatos, reconciliar contra registro real antes de implementar. Una sola factoría por paquete, API y worker misma composición. No inventar endpoints o permisos.

## MT01 — Inventario y reconciliación
Fijar SHA de ambos repos, recorrer árbol, manifests, SDK, rutas Python, C8, registry, bootstrap API/worker, SOPs, tests, UI, release/status. Matriz exhaustiva de todas las funciones existentes: ID, versión, input/output, productor, consumidor, autoridad, efectos, evidencia, dependencias, estado source/packaged/installed/published/authorized/executed/certified. Reconciliar alpha.2 local y alpha.4 nativa, cuatro capacidades conocidas y cualquier otra real. Verificar bytes tarball, lockfile, provenance, licencias, manifestDigest. Resolver qué adaptador tiene consumidores. Gate: inventario sin duplicados y plan delta aprobado.

## MT02 — Contratos y empaquetado C8
Consolidar factoría nativa, mantener compatibilidad histórica y migración reversible. Exportar contratos cerrados y schemas, catálogo de errores, versión de protocolo, manifest y digests reproducibles. Verificar instalación limpia y rechazo de artefacto alterado. No copiar lógica del hijo al padre. Gate: build, pack, typecheck, parity y consumo limpio.

## MT03 — Autoridad y ciclo de ejecución
Completar trusted ports, identidad owner/actor/agent/tenant/policy, autorización vigente y delegaciones acotadas. Recursos elegidos por host; no URL/token/credencial desde LLM. Aprobaciones, revocación, cancelación, claim durable, vínculo grant/receipt, reconciliación sin reintento ciego, timeouts, presupuestos, DLQ. Verificar API/worker y lifecycle install/update/drain/rollback. Gate: pruebas negativas de identidad, scope, expiración, revocación, replay, duplicación y resultado incierto.

## MT04 — Lecturas y configuración
Cerrar security.assets.read, security.findings.read, security.jobs.read y security.configuration.evaluate. Evaluación offline de snapshot explícito, sin inferir inspección en vivo. Minimizar datos, paginación acotada, coverage y securityGuarantee false. Nuevos candidatos: security.inventory.snapshot.read, security.controls.status.read, security.job.status.read. No duplicar IDs si existen. Gate: recorrido real C8 con fixtures y lectura autorizada propia, denegación sin grant.

## MT05 — Auditoría defensiva de software propio
Exponer capacidades candidatas security.scan.secrets, security.scan.dependencies, security.scan.source, security.scan.container, security.sbom.generate mediante adaptadores Gitleaks/OSV/Semgrep/Trivy existentes. Solo repos/artefactos propios o entregados y autorizados, lectura local o fuentes de advisories aprobadas, no envío de código/secrets a terceros por defecto. Redactar secretos, fijar versiones, límites y evidencia. Jobs durables, resultados normalizados y deduplicación. Gate: fixtures vulnerables/limpios, falsos positivos, timeout, cancelación, aislamiento, ausencia de secretos en logs.

## MT06 — Inventario, riesgo y hallazgos
Candidatos security.assets.register, security.findings.triage, security.risk.assess, security.findings.verify. Registro y cambios con aprobación según efecto, historial inmutable, estados explícitos, responsable, severidad, evidencia, cobertura y caducidad. Verificación defensiva sobre artefactos autorizados, no explotación de sistemas. Gate: transiciones inválidas rechazadas, trazabilidad y separación de autoridad.

## MT07 — Gobernanza y privacidad
Candidatos security.compliance.evaluate, security.privacy.review, security.vendor.review, security.controls.gap_report. Reutilizar governance/legal.py y privacy_guard.py. Inventarios, obligaciones potenciales RGPD/LOPDGDD/AI Act/NIS2/DORA/CRA/ENS, fuentes fechadas, aplicabilidad, contradicciones, responsables y evidencia. Revisión humana jurídica; no certificar cumplimiento. Gate: datos incompletos generan incertidumbre, fuentes caducadas señaladas, minimización y aislamiento.

## MT08 — Fraude y comunicaciones
Candidatos security.fraud.message.evaluate, security.fraud.payment_change.review, security.fraud.domain.review. Reutilizar governance/fraud.py; analizar mensajes aportados o conectores autorizados, cabeceras autenticadas cuando disponibles, SPF/DKIM/DMARC solo con evidencia verificable, reputación mediante fuentes aprobadas. Deepfake: evaluación de señales y derivación humana, no certeza de identidad. No enviar mensajes, transferir fondos ni bloquear cuentas automáticamente. Gate: fixtures benignos/fraudulentos, cambios de pago requieren verificación independiente.

## MT09 — Incidentes y recuperación
Candidatos security.incident.open, security.incident.timeline.read, security.incident.plan, security.recovery.plan. Reutilizar incidentes/recovery, custodia, clasificación, responsables, cronología y plazos potenciales de notificación. Contención y recuperación como propuestas; cambios productivos fuera de automatización hasta autorización específica y pruebas. Gate: simulacro sintético, receipts, separación de roles, no notificaciones externas automáticas.

## MT10 — Remediación supervisada
Candidatos security.remediation.propose, security.remediation.validate, security.remediation.review, security.remediation.rollback_plan. Reutilizar reglas sintéticas existentes; ampliar a correcciones defensivas de configuración, dependencias y código propio con fixtures. Diff privado, hash original, pruebas aisladas, aprobación humana, rollback verificable. No publicación, merge ni despliegue autónomos. Gate: cambios fuera de scope rechazados, regresiones, integridad, revisión y reversibilidad.

## MT11 — Laboratorio sintético y seguridad de agentes
Candidatos security.lab.scenario.list, security.lab.run_synthetic, security.lab.results.read, security.lab.retest_synthetic. Reutilizar misiones, gemelos, broker, oráculos, ledger y adaptadores ya admitidos. Solo escenarios sintéticos predefinidos, sin objetivos externos, sin credenciales reales, sin egress, cuotas, parada y revisión. Evaluar robustez de instrucciones, aislamiento de datos, autorización, tool misuse y resistencia a entradas no confiables mediante fixtures inocuos. Gate: aislamiento independiente, intentos de salida bloqueados, reproducibilidad y evidencia. No habilitar proveedores no verificados.

## MT12 — Evidencia, informes y observabilidad
Candidatos security.evidence.read, security.report.generate, security.metrics.read. Custodia, hashes, acceso mínimo, retención, redacción, informes técnicos/ejecutivos, métricas de latencia/coste/errores/cobertura, trazas correlacionadas con turn/claim/job. No secretos en memoria/logs. Gate: informe reproducible, integridad y permisos, reconciliación de jobs.

## MT13 — Integración final Agente
Publicar artefacto fijado y actualizar vendor/lock/pins en rama padre. Conectar trusted ports reales al servicio Python autorizado, registro C8 y bootstrap API/worker; eliminar composición duplicada solo tras demostrar consumidores y migración. Conectar event-relay y cognition-adapter al bus y memoria canónica con deduplicación, autorización, redacción y ACK. No memoria paralela. SOPs componibles para Pedro/LAIA: auditoría propia, consulta hallazgos, compliance, fraude, incidentes, remediación propuesta, laboratorio sintético, informe. Chat comunica estados reales, no simula resultados. Gate: cada capacidad admitida invocable desde runner, pruebas de denegación, replay y recuperación.

## MT14 — Experiencia operativa
Reutilizar UI existente: estado de capacidades, selección de activos autorizados, aprobación, progreso, cancelación, hallazgos, informes, evidencias y errores. No rediseño ni botones ficticios. Pruebas desde chat y UI móvil: petición → propuesta → aprobación cuando corresponda → ejecución → receipt → informe → memoria autorizada. Gate: E2E por SOP, accesibilidad básica y estados denied/empty/failed/unknown.

## MT15 — Certificación y piloto
Piloto defensivo exclusivamente sobre infraestructura propia autorizada, primero offline/sintética. Matriz de cobertura por capacidad, pruebas negativas, carga, recuperación, rollback, revisión independiente, runbooks y aceptación owner. Separar readiness comercial de certificación legal. Entregables: inventario final, manifest fijado, evidencias CI, informe de riesgos residuales, manual de operación, lista de capacidades bloqueadas y motivos. No cerrar si hay bypasses de autorización, fuga de datos, efectos no autorizados o resultados ficticios.

## Definición de terminado por capacidad
Contrato tipado + implementación reutilizada + artefacto verificable + registro C8 + puerto real autorizado + SOP + prueba positiva y negativa + receipt durable + observabilidad + cancelación/reconciliación según efecto + ejecución E2E desde Agente + evidencia y rollback. Una capacidad bloqueada se muestra como bloqueada, no como terminada.
## Orden
MT01→02→03; MT04–12 después de contratos y autoridad, paralelizar solo con propietarios de archivos disjuntos; MT13→14→15. Reconciliar inventario después de cada MT. Owner decide alcance y aceptación. No habilitar operaciones externas activas por esta campaña.
