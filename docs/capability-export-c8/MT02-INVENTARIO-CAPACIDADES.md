# MT02 — Inventario granular de capacidades y subcapacidades
Fecha 2026-12-10 UTC. Rama campaign/capability-export-c8. Continuidad MT01 c3e640035f39d15bfc5945a44d12d7cfc876d8f8. Código hijo fijado a 5b89e624051d04f7416b4b1b4c8d673ea5bff402; contrato padre de referencia a3def598a81fa249099e3dd7b7308de00fd20ca3 (solo lectura). Alcance: auditoría de código, no activación ni implementación.
 
## 1. Método y criterio
Se releyó MT01, se inspeccionaron los registradores HTTP app.py, features.py, agents/routes.py, governance/routes.py, observability_routes.py, billing/routes.py, workspace.py, SDK client.ts y modelos/funciones críticas. Las rutas de negocio de la matriz omiten el prefijo /v1/tenants/{tenant}; la identidad es contexto autenticado del padre, no parámetro del LLM. No se presupone que una ruta sea una capacidad. Un identificador R/P/W es una clave de auditoría, NO un id de runtime ni un nuevo schema. Solo los tres IDs security.* previamente declarados se fijan como existentes. El nombre y efecto son análisis preliminar; schemas finales, taxonomía y contratos C8 serán MT03–05. La matriz tampoco concede autoridad.
 
Efectos: D=consume delegación una vez (at-most-once, no retry ciego); R=consulta candidata (no afirmar pureza del transporte hasta comprobar auditoría/credenciales); R*=lectura o preflight con posible auditoría/otros efectos a revisar; P=función de cálculo candidata pura sobre datos fijados, no llamada de red; W=escritura/creación/transición, requiere decisión de política y análisis de idempotencia. Riesgo provisional: D y R medio por datos/consumo; R* medio/alto si sensible; P bajo sobre datos autorizados sin secretos; W alto salvo análisis específico. No se fijan valores de requiresApproval por defecto: kernel y contrato publicado mandan. Estado uniforme: implementación observada (no equivale a DECLARED C8), C8 aún no validado, CONNECTED/VERIFIED/ENABLED no acreditados en esta campaña. Primeras tres tienen puente histórico y descriptor, no publicación productiva.
 
Grupos de preparación (no olas definitivas):
- A — Primeras candidatas: bridge padre existente
- B — SDK existente; requiere binding de política y prueba
- C — API existente sin SDK dedicado observado
- D — Primitiva interna; evaluar frontera tipada antes de exportar
- E — Operación con efecto, gates y contrato de ejecución
- F — Procedimiento de gobierno posterior; no activar
- L — Laboratorio excluido del primer paquete
 
## 2. Matriz de 51 operaciones candidatas y primitivas
| Ref | Operación | Fuente Python | Vía | Entrada existente (resumen) | Resultado | Efecto | Grupo | Restricción/dependencia |
|---|---|---|---|---|---|---|---|---|
| R01 | Inventario de activo autorizado | agents/capabilities.py Delegations.use · assets.read | POST /delegations/use · governedRead | {} en padre; recurso y token del servidor | Activo público minimizado | D | A | security.assets.read |
| R02 | Hallazgos por activo autorizado | agents/capabilities.py Delegations.use · findings.read | POST /delegations/use · governedRead | {}; recurso y token servidor | Hasta 100 hallazgos con estado/severidad/revisión | D | A | security.findings.read |
| R03 | Trabajos por activo autorizado | agents/capabilities.py Delegations.use · jobs.read | POST /delegations/use · governedRead | {}; recurso y token servidor | Hasta 100 trabajos, estado, referencia de resultado | D | A | security.jobs.read |
| R04 | Listar inventario paginado | service.py Service.list_assets | GET /assets · assets() | cursor/limit | Página de AssetPublic | R | B | No equivale a R01; alcance adicional |
| R05 | Consultar activo por referencia | service.py Service.get_asset | GET /assets/{asset_id} | asset_id | AssetPublic | R | C | Sin método SDK dedicado observado |
| R06 | Listar hallazgos paginados | findings/store.py FindingStore.list | GET /findings · findings() | cursor/limit | Página de hallazgos | R | B | No equivale a R02; revisar scope |
| R07 | Consultar historial de hallazgo | findings/store.py FindingStore.history | GET /findings/{finding_id}/history | finding_id, cursor/limit | Historial de observaciones | R | C | API sin SDK dedicado |
| R08 | Consultar estado individual de trabajo | jobs/store.py JobStore.get | GET /jobs/{job_id} · job() | job_id | Job con estado y revisión | R | B | No equivale a R03 |
| R09 | Consultar presupuesto | billing/reservations.py Ledger.summary | GET /budget · budget() | Sin entrada de negocio | Resumen contable local | R | B | No permite ampliar presupuesto |
| R10 | Consultar controles agénticos | agents/controls.py Controls.list | GET /agent/controls · policy() | Sin entrada de negocio | Epoch y controles | R | B | No autoriza operaciones |
| R11 | Consultar informe | reports.py Reports.get | GET /reports/{report_id} · report() | report_id, formato en API | Informe scoped | R* | B | Comprobar auditoría de lectura y minimización |
| R12 | Consultar metadatos de evidencia | evidence/vault.py Vault.metadata | GET /evidence/{evidence_id} | evidence_id | Metadatos públicos y referencias | R | C | Sin contenido original |
| R13 | Leer evidencia redactada | evidence/vault.py Vault.read | GET /evidence/{evidence_id}/content | evidence_id | Contenido redactado y metadatos | R* | C | Salida no confiable; excluir secretos |
| R14 | Consultar logs operacionales | telemetry/logging.py OperationalLogs.search | GET /logs | cursor/limit | Logs acotados | R | C | Solo scope y proyección autorizada |
| R15 | Consultar tablero técnico | telemetry/views.py Views.dashboard | GET /dashboard | Sin entrada de negocio | Resumen técnico | R | C | No crea workspace paralelo |
| R16 | Consultar investigación de trabajo | telemetry/views.py Views.investigation | GET /investigation/jobs/{job_id} | job_id | Proyección de investigación | R | C | No atribuir causalidad sin evidencia |
| R17 | Consultar casos de gobierno | governance/store.py Cases.get | GET /governance/records/{record_id} | record_id | Caso autorizado | R* | C | Visibilidad por clase de caso |
| R18 | Consultar fuentes normativas registradas | governance/legal.py Legal.sources | GET /governance/sources | Sin entrada de negocio | Catálogo de fuentes | R | C | No garantiza actualidad normativa |
| R19 | Consultar evaluación legal | governance/legal.py Legal.view | GET /governance/assessments/{record_id} | record_id | Evaluación candidata | R* | C | No certifica cumplimiento |
| R20 | Consultar expediente de brecha | governance/privacy.py Privacy.breach_view | GET /privacy/breaches/{record_id} | record_id | Vista de expediente | R* | C | Metadatos sensibles |
| R21 | Consultar vista de workspace técnico | workspace.py Workspace.view | GET /workspace | Sin entrada de negocio | Proyección técnica | R | C | No sustituye vistas del padre |
| R22 | Consultar propuesta de revisión | workspace.py Workspace.proposal | GET /reviews/proposals/{proposal_id} | proposal_id | Propuesta existente | R | C | No ejecuta aprobación |
| R23 | Consultar concesión de alcance | service.py Service.get_grant | GET /grants/{grant_id} | grant_id | Grant vigente o histórico | R | C | No emite ni amplía concesión |
| R24 | Verificar integridad de auditoría | service.py Service.audit_integrity | GET /audit/integrity | Sin entrada de negocio | Resultado de verificación de cadena local | R | C | No certifica todo el sistema |
| P01 | Evaluar preflight de auditoría | service.py Service.preview | POST /audits/preview · auditPreview() | AuditPreview: asset_id, grant_id, profile, requests, maximum_cost_cents | preflight_passed, scan=false, budget_reserved=false | R* | B | POST no implica ejecución de scanner |
| P02 | Explicar permiso de delegación | agents/capabilities.py Delegations.explain | POST /agent/explain | UseRequest; token y recurso del servidor | dry_run=true, token_consumed=false | R | C | No sustituye PDP; no consume token |
| P03 | Validar SBOM CycloneDX 1.5 | sbom_validation.py validate | Función interna | JSON acotado 2 MiB | Documento válido o rechazo | P | D | Sin acceso remoto a schemas |
| P04 | Importar componentes observados | sbom_validation.py import_observed | Función interna | JSON SBOM validable | Componentes, hash, advertencias, status | P | D | Schema válido no equivale a inventario completo |
| P05 | Construir SBOM observado | sbom.py build | Función interna | Componentes normalizados, snapshot_id | Documento CycloneDX 1.5 | P | D | No afirma licencias ni alcance |
| P06 | Comparar inventarios de componentes | sbom.py diff | Función interna | Inventarios anterior y actual | added, not_observed, notice | P | D | No observado ≠ corregido |
| P07 | Evaluar prioridad de hallazgo | risk.py effective | Función interna | Hallazgo y instante fijado | Score/prioridad, política triage-v1, unknowns | P | D | No afirmar explotación; fecha explícita para replay |
| P08 | Verificar snapshot | snapshots.py SnapshotStore.verify | GET /snapshots/{snapshot_id} | snapshot_id | Manifiesto y verificación; no ruta de ficheros al modelo | R | C | Proyección API; revisar alcance de salida |
| W01 | Registrar activo | service.py Service.create_asset | POST /assets | AssetCreate: target_ref, kind, display_name | AssetPublic | W | E | Target preconfigurado; política de alta |
| W02 | Proponer concesión de alcance | service.py Service.propose_grant | POST /grants | GrantCreate: asset_id, consent_ref, profile, intervalo, límites, propósito | Concesión propuesta | W | E | Propuesta no autoriza |
| W03 | Adquirir snapshot autorizado | snapshots.py SnapshotStore.acquire | POST /snapshots | AuditPreview autorizado | Snapshot y hash | W | E | Custodia y límites; no SDK dedicado |
| W04 | Solicitar trabajo de auditoría estática | jobs/store.py JobStore.submit | POST /audits · submitAudit() | AuditJobCreate + clave idempotencia servidor | Job 202 + replayed | W | E | Gates; snapshot/hash/revisión; coste máximo 0 |
| W05 | Cancelar trabajo | jobs/store.py JobStore.cancel | POST /jobs/{job_id}/cancel · cancelJob() | job_id, expected_revision | Estado de cancelación | W | E | No deshace efectos ya ejecutados |
| W06 | Crear informe reproducible | reports.py Reports.create | POST /reports | ReportRequest: asset_id/job_ids/owner_ref/intervalo | Informe persistido y cobertura | W | E | Sin método SDK create; no éxito por texto |
| W07 | Proponer revisión de hallazgo | reviews.py Reviews.propose | POST /reviews/proposals | ReviewProposal: finding_id/revisión/acción/razón/evidencias | Propuesta revisable | W | F | verify_fixed depende de retest; aprobación separada |
| W08 | Registrar observación antifraude | governance/fraud.py Fraud.observe | POST /fraud/observations | FraudObservation y evidence_ref | Caso/señales | W | F | No afirmar identidad verificada |
| W09 | Crear inventario de cumplimiento | governance/legal.py Legal.inventory | POST /governance/inventories | Inventory: recurso, roles, fines, proveedores, contexto | Inventario persistido | W | F | Unknowns explícitos |
| W10 | Preparar evaluación normativa | governance/legal.py Legal.assess | POST /governance/assessments | Assessment: inventory_id, source_bundle_hash, date_claims | Evaluación candidata | W | F | Revisión humana; fuentes versionadas |
| W11 | Registrar control con evidencia | governance/legal.py Legal.control | POST /governance/controls | Control: assessment_id, régimen, control_ref, owner_ref, evidencias | Registro de control | W | F | No declaración automática de cumplimiento |
| W12 | Proponer solicitud de privacidad | governance/privacy.py Privacy.request | POST /privacy/requests | RightsRequest: acción, targets/revisión, referencias legales | Expediente | W | F | Proponer ≠ aplicar/borrar |
| W13 | Registrar posible brecha | governance/privacy.py Privacy.breach | POST /privacy/breaches | Breach: recurso, detección, rol, riesgo, etc. | Expediente y contexto temporal | W | F | No notificación externa ni juicio definitivo |
| W14 | Abrir incidente | governance/incidents.py Incidents.create | POST /incidents | Incident: recurso, owner, evidencias, case_key | Caso de incidente | W | F | No contención automática |
| W15 | Transición de incidente | governance/incidents.py Incidents.transition | POST /incidents/{record_id}/transition | IncidentTransition: revisión, estado, evidencia | Caso actualizado | W | F | Validar transición; no falsa resolución |
| W16 | Proponer contención | governance/incidents.py Incidents.propose_containment | POST /containments | Containment: incidente, grant y revisión | Propuesta de acción lab | W | L | Acción actual limitada a lab_revoke_work_grant |
| W17 | Proponer nota técnica | agents/effects.py Effects.propose | POST /agent/effects/proposals | NoteProposal | Propuesta de nota | W | F | No equivalente a commit ni a lectura delegada |
| W18 | Crear evidencia bajo custodia | evidence/vault.py Vault.put | POST /evidence | EvidenceUpload: content_b64, media_type, source_job_id | Metadatos de evidencia | W | E | Preferir referencia de artefacto resuelta por servidor |
| W19 | Planificar remediación sintética | governance/remediation.py Remediation.plan | POST /remediations | RemediationPlan: snapshot, finding/revisión, regla fixture, licencia | Plan lab | W | L | No parche productivo |
 
Conteo por grupo: A=3, B=7, C=17, D=5, E=7, F=10, L=2. Incluye primitivas, candidatos y dos entradas lab bloqueadas; no son 51 capacidades instaladas. No se desdoblan formatos de salida, getters de infraestructura ni variantes de un mismo job en capacidades ficticias.
 
## 3. Subcapacidades existentes: no exponer automáticamente
| Familia | Implementación | Papel |
|---|---|---|
| Análisis de secretos | adapters/gitleaks.py parse + StaticScanner.scan | Variante cerrada de W04; resultado minimizado; no datos crudos |
| Dependencias | adapters/osv.py parse + offline_database.verify_cache | Variante W04; requiere caché verificable |
| Análisis estático | adapters/semgrep.py parse | Variante W04, reglas autorizadas |
| Contenedores/componentes | adapters/trivy.py parse | Variante W04; no ampliar a escaneo remoto |
| Interpretación de salida | adapters/common.py load_json, safe_identifier, safe_path, check_run | Validaciones internas; no herramienta genérica |
| Normalización de findings | findings/normalize.py normalize | Valida herramienta/policy hash, deduplica por identidad tenant/asset/rule/path; output Observation; no aceptar resultado fabricado como evidencia |
| Persistencia de findings | findings/store.py FindingStore.record | Efecto interno del worker, no capacidad independiente |
| Redacción | evidence/redaction.py text, structure, redact | Interna a custodia; evaluar exportación pura separada solo si hay caso de uso y tests |
| Formatos | reports.py render_html, render_csv | Subfunciones del informe; no multiplicar IDs por formato |
| Identificador componente | sbom.py purl | Primitiva de SBOM, no SOP |
| Revalidación | service.py validate_authorization; agents/capabilities.py checked | Frontera de seguridad obligatoria; no decisión LLM |
| Persistencia job | JobStore.claim/heartbeat/fail/complete; Worker.run_once/reconcile | Runtime técnico interno; no duplicar colas empresariales |
 
W04 tiene variantes tool gitleaks/osv/semgrep/trivy en SDK; no cuatro mecanismos de ejecución nuevos. Revisar más adelante si contratos distintos son necesarios por costes, riesgo, cobertura o esquema. La vía ya implementada es submit → worker → scanner → normalización → persistencia → outbox. El resultado aceptado no implica completado. Pruebas activas solo en activos autorizados y bajo gates del servicio.
 
## 4. Operaciones internas y privilegiadas excluidas de exportación general
| Operación existente | Ancla | Razón |
|---|---|---|
| Emitir, consumir y revocar delegación | Delegations.issue/use/revoke; /delegations | emisión/revocación servidor; consumo encapsulado R01–03 |
| Aprobar/revocar concesión | Service.approve_grant/revoke_grant; /grants/... | autoridad humana con hash/revisión; no LLM |
| Aprobar manifiesto y crear manifiesto de agente técnico | Registry.create/approve; /agents/manifests | configuración administrativa, distinta de C8 |
| Cambiar controles | Controls.change; POST /agent/controls | step-up, nunca por entrada de modelo |
| Aprobar descriptor, observar y proponer herramienta MCP | ToolRegistry.propose/approve; /agent/tools | registro técnico, no catálogo nuevo padre |
| Invocar MCP genérico | MCP.handle; /agent/mcp | no abrir canal alternativo |
| Crear flujo, proponer/aprobar release y preflight de egreso | DataFlows.create/propose_release/approve_release/egress_preflight | control de salida, no bypass |
| Aprobar y commit de nota | Effects.approve/commit | aprobación y efecto separados de W17 |
| Reserva, inicio, cancelación, incierto, liquidación | Ledger.reserve/transition/settle; /budget/reservations | efectos internos y control de presupuesto |
| Poll/ACK | Outbox.poll/ack | transporte; persistir antes de ACK; no SOP de usuario |
| Eventos pasivos, consulta y ACK | Ingest.accept/list/acknowledge | fuente autenticada y transporte técnico |
| Original, revisión, hold y purga de evidencia | Vault.read(original=True), manage | privacidad/custodia, no exportar como lectura normal |
| Aprobar revisión | Reviews.approve | humano y revisión exacta |
| Aprobar revisión de caso | Cases.review | autoridad y evidencia |
| Aplicar derechos de privacidad | Privacy.apply | efecto potencialmente irreversible |
| Verificación antifraude | Fraud.verify | atestación humana por canal, no modelo |
| Contención real o lab | Incidents.execute/reconcile | solo lab; nunca habilitar real |
| Materializar/retest remediación | Remediation.materialize/retest | lab; retest sin ruta observada; no exponer como parche real |
| Logs hold/purge, backup/restore | OperationalLogs.hold/purge; recovery.backup_lab/restore_lab | administración técnica / laboratorio |
| Salud, métricas, consola, instalación, release | app.py, features.py, install.py, safety.py | operaciones de plataforma, no capacidades empresariales |
 
## 5. Contratos y dependencias críticas verificadas por lectura
- R01–03: Delegations.use realiza transacción, consulta por tenant y activo, actualiza used_at, audita delegation.used. Límite 100 para findings/jobs, security_guarantee=false; sin paginación en ese camino. El bridge del padre minimiza salida y declara coverage=not_reported. No prometer cobertura integral ni sustituir silenciosamente por endpoints paginados. R02/R03 no son consultas por id individual.
- P02: Delegations.explain usa conexión readonly, checked, ActionPolicy.explain y devuelve dry_run=true/token_consumed=false. Sigue requiriendo identidad y token válidos; no es autorización. No tiene SDK dedicado observado.
- P01: AuditPreview permite más solicitudes en Python que el SDK (1000 frente a 10000), y SDK limita static_read/coste 0; preservar intersección verificada, no ampliar. Preview no reserva presupuesto ni ejecuta scan.
- W04: AuditJobCreate fija schema_version=1, asset/grant/snapshot/hash, revisión grant, profile static_read, Tool, max_attempts 1–3 y coste máximo 0. La clave idempotente debe provenir del claim y ajustarse al SDK; no prometer retry seguro sin reconciliar pérdida de respuesta.
- P07: effective toma tiempo por defecto; para reproducibilidad hay que fijar instante. Política triage-v1, score derivado de severidad y contexto, explotación desconocida; no inteligencia externa inventada.
- P03/P04: parser bounded, CycloneDX1.5, schemas locales, límite componentes; importación no verificada, warnings por anidación o versión ausente. No afirmar despliegue, licencia o alcance.
- W07: ReviewProposal tiene expected_finding_revision, action cerrada, razón, evidence_ids, expiración, retest_job_id opcional. Proponer no es aprobar.
- R11/R13/R17/R19/R20 y P01: confirmar efectos auditados, visibilidad, respuesta y límites exactos en MT05; no declararlos read puro aún.
- F: no trasladar organización empresarial al hijo; sus principals/tenant IDs verifican contexto técnico. Conservar aislamiento.
 
## 6. Mapa de pruebas existentes (rutas relativas al repo; no reejecutadas)
| Conjunto | Archivos de prueba observados en MT01 | Cobertura a verificar en MT09 |
|---|---|---|
| R01–03, P02 | tests/security/test_agent_gateway.py; tests/contracts/test_agent_sdk_live.py; tests/unit/test_host_bridge.py; typescript/test/agent-contract.test.mjs | grant expirado/revocado, scope, consumo único, minimización, timeout y rechazo cross-tenant |
| R04–R08, W01–W05, P01/P08 | tests/security/test_api_foundation.py; tests/security/test_jobs_api.py; tests/integration/test_jobs.py; tests/integration/test_worker_multiprocess.py; tests/security/test_scan_boundary.py; tests/security/test_identity_tenancy.py | autorización, paginación, snapshot, idempotencia, worker y reconciliación |
| P03–P07, variantes scanner | tests/contracts/test_scanners.py; tests/contracts/test_extended_parsers.py; tests/docker/test_real_scanners.py; tests/docker/test_extended_scanners.py; tests/integration/test_reviews_reports.py | contrato de datos, límites, unknowns, determinismo; verificar casos individuales |
| R11–R13, W06–W07/W18 | tests/security/test_evidence_vault.py; tests/security/test_custody_api.py; tests/integration/test_reviews_reports.py; tests/integration/test_cyber_vertical_slices.py | custodia, revisión, informe parcial, no falso verified-fixed |
| R09/R10, gobierno | tests/integration/test_budget_concurrency.py; tests/security/test_governance.py; tests/security/test_agent_gateway.py | presupuesto, roles, casos, privacidad, fraude; separar efecto privilegiado |
| R14–R16, eventos | tests/integration/test_telemetry.py; tests/security/test_observability_controls.py; tests/security/test_ingestion.py | proyección autorizada, redacción, ámbito, dedupe |
| Empaquetado | tests/unit/test_install_artifact.py; tests/unit/test_install_manifest.py; tests/contracts/test_python_ts.py; typescript/test/client.test.mjs; typescript/test/pack.test.mjs | paquete, compatibilidad alpha.2/alpha.3, contratos, provenance |
No se atribuye PASS individual por nombre del test. MT01 identificó siete workflows verdes del SHA base; no se reejecutaron en este turno. Cada familia necesita localizar los casos concretos y las pruebas faltantes.
 
## 7. SOPs candidatos (composición futura, no nuevas implementaciones)
| SOP candidato | Secuencia conceptual usando referencias de matriz | Estado |
|---|---|---|
| Revisión de seguridad de activo | R01 → R02 → R03 → presentar límites | Primera vertical; grants independientes por operación |
| Consultar auditoría existente | R08 → R06 o R02 según alcance → R11 si hay informe | SDK/binding adicional pendiente; no nuevo scan |
| Revisión de permisos | P02 → R10 → propuesta de revisión humana si aplica | P02 no consume token ni autoriza; no alterar controles |
| Inventario de componentes | P03 → P04 → P05/P06 si hay baseline | Frontera pura no expuesta, datos autorizados y procedencia |
| Auditoría estática autorizada | P01 → W03 → W04 → R08 → W06 → R11 | Gates bloquean ejecución real; no activar |
| Revisión de hallazgos | R02/R07 → P07 → W07 → revisión humana por vía existente | No aprobar desde LLM |
| Gestionar incidente | R17 → W14 → W15 (evidencia y autoridad) | No ejecutar contención; evitar duplicar caso existente |
| Verificar backup | Sin binding exportable comprobado | recovery.py lab ≠ backup cliente; no inventar |
Las cinco referencias procedimentales 21.01–21.05 de campaign/procedural-convergence se conservan como material parcial; no convertir sus prompts en ejecución. SOPs empresariales corresponden al padre y deberán usar C7 publicado. Esta tabla solo describe dependencias candidatas.
 
## 8. Handoff MT03
- Contrastar cada grupo con capability.ts, capability-package.ts, actions.ts, taxonomy.ts, C7 y C8 en el HEAD vigente; no redefinir schemas ni usar los IDs R/P/W en runtime.
- Prioridad: tres contratos security.assets.read, security.findings.read, security.jobs.read con adaptador actual y efecto delegation.consume estructurado. Examinar qué parte del contexto C8 permite resolver la identidad, recurso y token sin ampliar entradas ni modificar padre. Si falta contexto, bloqueo explícito para A08.
- Verificar compatibilidad de alpha.2 instalada con alpha.3 y candidato code-c04 antes de seleccionar artifact.
- Distinguir entradas/salidas del SDK y schemas del contrato, validación de runtime y permisos. Resolver discrepancia entre allowlists de InstallManifest, HostIdentity y Delegations.
- No declarar ENABLED en ningún tenant; la publicación y activación corresponden al padre.
 
## 9. Bitácora y cierre
Se eligió una matriz documental en vez de un manifiesto ejecutable para no consolidar prematuramente IDs, riesgos ni campos C8. Se conservó la misma rama MT01. No se tocó código funcional, /agente, branches paralelas, secretos ni despliegues. No se ejecutó código ni se certificaron operaciones. Inventario granular estático de las familias observadas, no enumeración exhaustiva de todas las funciones del laboratorio ni equivalencia API-capacidad. La consulta auxiliar de branch REST con slash codificado fue rechazada por el conector; la rama sí se leyó mediante fetch_file de MT01 y se publica mediante API de contenido. Rollback: revertir solo este commit documental. Producción NO_GO sin cambios.
