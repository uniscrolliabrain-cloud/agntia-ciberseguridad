# MT03 — Correspondencia contractual con /agente (C1, C4, C5, C7, C8)
Fecha: 2026-12-10 UTC. Estado: STATIC_CONTRACT_MAP_COMPLETE / PACKAGE_EXECUTION_NOT_VERIFIED / NO_GO producción.
Base padre main comprobada: a3def598a81fa249099e3dd7b7308de00fd20ca3. Base hijo main comprobada: 5b89e624051d04f7416b4b1b4c8d673ea5bff402. Continuidad: MT01 c3e640035f39d15bfc5945a44d12d7cfc876d8f8, MT02 a7b3601c907e2e62e08200e0dc479e1f16856140. Solo escritura documental en el hijo. No cambios en padre, no cambios de contrato, no ejecución ni activación.
 
## 1. Fuente de verdad: contratos reales y estado de integración
Todas las rutas de esta sección son relativas a /agente, SHA padre indicado arriba.
| Contrato | Fuente inspeccionada | Función y estado |
|---|---|---|
| CAPABILITY_V1 | packages/domain/src/capability.ts | Esquema Zod y bundle tenant. Código existente. |
| ACTIONS_V1 / TAXONOMY_V1 | packages/domain/src/actions.ts, taxonomy.ts | 16 verbos y 15 familias cerrados; actionType/family opcionales en capability.ts. |
| C1 | docs/plano/CAPACIDADES.md, tests/capacidades/harness.ts (referencia del documento) | Test real por capacidad con dos empresas. No confundir registro con test ni test con autorización. |
| C4 | packages/domain/src/operation-proposal.ts | Propuesta estricta de humano o Slow: tenant, target fijado, input, rationale, evidence, idempotencyKey, createdAt, authority:none. Slow necesita evidencia de su empresa. |
| C5 | apps/server/src/engine/authority/contract.ts | AuthorityPort.authorize y decide; interfaz, no implementación acreditada aquí. Delegación en PDP/runner/SOP existentes. |
| C6 | docs/plano/04-CONTRATOS-COMPARTIDOS.md | Aprobación genérica por hash exacto, productor A06; no duplicar en hijo. |
| C7 | packages/domain/src/sop.ts, apps/server/src/engine/execution/sop-fence.ts, docs/plano/aspectos/A07-sop-paso-capacidad.md | Main mantiene 17 tools fijas; fence limita siete pasos directos y dos adaptadores runner. A07 debe permitir capabilityId de bundle. Ninguno de los tres IDs cyber es paso SOP actual. |
| C8 | packages/domain/src/capability-package.ts, docs/plano/aspectos/A08-instalacion-capacidades.md | Contrato escrito; falta acreditar cargador y activación; A08 depende A07. |
| Registro/publicación | apps/server/src/engine/capabilities/registry.ts, child-bindings.ts; packages/domain/src/child-inventory.ts, child-selection.ts | Resolución fresca y pin de versión/SHA/digest; reconciliador read-only sin autoridad ni instalación. |
| Ejecución | apps/server/src/engine/execution/capability-runner.ts, tool-executors.ts, outcome.ts; packages/domain/src/execution-context.ts | Runtime existente, claims, CAS, aprobación y recibos. ToolExecutor.run no coincide automáticamente con CapabilityExecutor. |
| Seguridad y proyecciones | apps/server/src/engine/security-v2/{capabilities,contracts,sdk-adapter,event-relay,cognition-adapter}.ts | Tres descriptores y bridge existente; relé y proyector existentes. No registro C8 ni activación demostrada. |
| PDP | apps/server/src/engine/authz/pdp.ts | deny-overrides, fail-closed, rol fresco y allowedTools para recurso action/execute. |
| Pruebas | tests/contratos/contratos-compartidos.test.ts | Casos C4/C5/C8 positivos y negativos; inspeccionados, no ejecutados. C8 valida forma, duplicados, ejecutor faltante/sobrante y contractVersion, no comportamiento. |
El índice del plano atribuye cambios de estos contratos a sus productores. Búsqueda de ramas plano/a07 y plano/a08 mediante conector no devolvió resultados; no prueba ausencia de trabajo paralelo. Main sí contiene todavía enum SOP cerrado y esquema C8 sin acreditación de loader. No editar ramas del padre. Revalidar al iniciar MT08.
 
## 2. C8 exacto: superficie a consumir
capabilityPackageManifestSchema es strictObject con packageName (1–200), version (1–80), contractVersion literal 1, origin (1–200), capabilities (1–200 CapabilityContract).
CapabilityPackage = { manifest: CapabilityPackageManifest; executors: Readonly<Record<string, CapabilityExecutor>> }.
CapabilityExecutor = (input: unknown, ctx: CapabilityExecutionContext) => Promise<CapabilityExecutionResult>.
CapabilityExecutionContext = { tenantId: string; actorId: string; idempotencyKey: string; signal: AbortSignal }.
CapabilityExecutionResult = { output: unknown; externalRef?: string }.
validateCapabilityPackage comprueba esquema, IDs únicos, funciones presentes y ninguna clave de ejecutor extra. No verifica procedencia, identidad, permisos, input/output de una ejecución ni fidelidad de efecto. No redefinir este contrato en el hijo; usar tipos y validación del padre en consumidor de ensayo fijado a SHA. No importar en tiempo de ejecución módulos privados del servidor del padre desde el SDK independiente.
 
Propuesta documental de envoltorio (NO manifiesto instalable): packageName @agntia/ciberseguridad; origin agntia-ciberseguridad (enum childRepositoryNames); version debe ser la versión real del artefacto seleccionado, no la versión del contrato. contractVersion=1. Cada uno de los tres IDs existentes tendrá un ejecutor; no agregar 48 candidatos como si estuvieran verificados. El padre fija SHA y digest de contrato normalizado y publicación; el tarball/provenance se verifica por su propio digest. Estos tres digests no son intercambiables.
 
## 3. Mapeo campo a campo de CapabilityContract
| Campo exacto | Regla para hijo | Estado |
|---|---|---|
| id | Mantener IDs padre R01–03; R/P/W son claves auditoría, no runtime IDs. | Confirmado para 3 |
| version | 2.0.0 de descriptores actuales; cualquier cambio semántico/digest requiere revisión del productor, no sobreescribir registro. | Versión descriptor observada; contrato completo pendiente |
| name, description | Explicar operación y límites reales; nombre no es permiso. | Propuesta editorial |
| kind | tool para operación atómica; skill solo si corresponde al mecanismo real; sop/composite no se inventan por agrupar endpoints. | Propuesta |
| inputs, outputs | z.record(z.string(), z.unknown()), defaults {}; metadata no equivale a validación ejecutable. Ejecutores validan con schemas cerrados y presupuesto. | Confirmado |
| preconditions | Strings <=500, hasta 50; documentan requisitos, no los ejecutan. | Confirmado |
| sideEffects | Array de {kind:read/write/external_write/notification,target,reversible,description?}; ver sección 4. | Confirmado |
| permissions | Strings <=200, hasta 50. No es grant; requiere regla PDP/allowedTools real. No fijar strings no acreditadas. | Pendiente publicación |
| risk | low/medium/high/critical. Default low no aplicable por comodidad; revisar alcance, exposición y efectos. | Provisional MT05 |
| cost | timeMs/tokens/currencyEur opcionales no negativos; no inventar coste 0 ni SLA. | Pendiente medición |
| idempotency | idempotent/at-most-once/at-least-once. Default idempotent no demuestra comportamiento. | R01–03 at-most-once |
| retryable | false para R01–03. Resto por evidencia y reconciliación. | R01–03 confirmado |
| compensatable/compensationId | Consumo de token irreversible, false; no emitir otro token para simular compensación. | Propuesta conservadora |
| requiresApproval | Booleano; no sustituye concesión vigente del hijo. Aprobación de cada operación determinada por host, no inferida de defaults. | Pendiente autoridad |
| tags | Usar dominio cyber/security como etiquetas propuestas, no ampliar enum family. | MT04 |
| actionType/family | Enums nativos, no inventar SECURITY ni COMPLIANCE activo; véase tabla provisional. | MT04 revisa |
 
## 4. Primera vertical exacta: 3 descriptores existentes
| Ref | ID padre / versión | Nombre hijo | Entrada expuesta | Resultado del puente padre |
|---|---|---|---|---|
| R01 | security.assets.read / 2.0.0 | assets.read | {} cerrado | items con id y state registrado/deshabilitado, proyección minimizada |
| R02 | security.findings.read / 2.0.0 | findings.read | {} cerrado | items id, state, revision y severity según validación existente |
| R03 | security.jobs.read / 2.0.0 | jobs.read | {} cerrado | items id/state; result_hash del hijo NO viaja en proyección actual |
En todos: CyberSdkBridge.read retorna schemaVersion:"2.0", tenantId, actorId, capability (nombre hijo), delegationId, resourceId, items, coverage:"not_reported", securityGuarantee:false. El SDK hijo impone scope del grant, data limitada; Delegations.use limita a 100 trabajos/hallazgos. Bridge acepta como máximo 1000 items, verifica estados, IDs y duplicados, minimiza a campos permitidos. No prometer que una lectura lista todos los activos, ni todos los findings. No exponer token, flow original, contenido de evidencia o hash del resultado por defecto.
 
SECURITY_READ_CAPABILITIES es descriptor, no CapabilityContract completo: sideEffects:["delegation.consume"] (strings), requiresDelegation:true y child no pertenecen al esquema CapabilityContract. No convertir la lectura en pure-read para pasar el runner. Propuesta de traducción estructurada (requiere revisión A08): [{kind:"external_write",target:"delegation.consume",reversible:false,description:"Consume una delegación de un solo uso en el servicio especializado"}] y, si conviene, efecto read scoped separado. Motivo: transacción remota actualiza used_at y audita. Es externo al runtime padre; no supone escritura de activo cliente. Runner trata external_write como privilegiado y exige autoridad/claim, incluso si requiresApproval false. Debe revisarse con A08/PDP si la aprobación debe ser por operación o si el grant vigente y el policy binding bastan; no declararlo como autorización. Alternativa write no debe utilizarse para eludir clasificación/privilegio, solo si productor establece esa semántica. En ambos casos needsClaim=true por efecto no read. idempotency at-most-once y retryable=false no cambian.
 
## 5. Bloqueo de contexto y solución sin nuevo contrato del hijo
SecurityIdentity exige tenantId (regex alfanumérico/guion/underscore, 1–64), actorId, agentId, policyRevision. SecurityAuthorization.current(identity) y delegation(identity,capability) son callbacks server-only. Grant contiene client, tenantId/actorId/agentId/policyRevision, resourceId, oneUseToken, grantId, expiresAt. CyberSdkBridge compara identidad, vigencia, recurso y token, comprueba autorización antes y después y valida/minimiza salida.
C8 solo pasa tenantId, actorId, idempotencyKey y signal. No tiene agentId, policyRevision, recurso, roleId, taskId, correlationId, grant ni credencial. ExecutionContext del runner sí tiene owner, role, roleId, requestId, correlationId, runtimeId, goalId, taskId, threadId, turnId, actorId, sessionId y approvalId, pero no entrega automáticamente estos datos al ejecutor C8. No inferir agentId=actorId ni roleId; no reconstruir recurso a partir de texto de modelo.
 
Propuesta para A08 (no implementada): composición server-only en loader existente planificado, resolver identidad/delegación/recurso exclusivamente a partir de ejecución y política publicada vigente, con dependencia confiable inyectada y ligada al claim; reutilizar CyberSdkBridge. La firma de CapabilityExecutor permanece exacta. La composición debe probar que ctx.tenantId/actorId/idempotencyKey coinciden con la operación autorizada y que dos tareas concurrentes del mismo actor no intercambian recursos ni grants. No usar closure mutable compartida ni contexto global por actor. Si C8 actual no permite tal resolución inequívoca en el wiring real, detener integración y pedir decisión al productor A08; no añadir campos ni transportar token en input. No introducir nuevo motor, cola, policy store o API genérica.
 
Humanos y Slow producen C4; autoridad C5 resuelve. El runner actual exige actorId/roleId y construye agentActor con rol real al autorizar; no demuestra que un humano pueda ser mapeado a un agente por defecto. A05/A08 deben definir vía autorizada para cada proponente existente. No simular identidad Pedro ni copiar su perfil al hijo.
 
## 6. Bloqueo de recibos y cancelación (semántica, no forma)
ToolExecutor.run(ctx: ExecutionContext, capabilityId, inputs, idempotencyKey?) -> Promise<unknown>; CapabilityExecutor(input,ctx C8) -> Promise<{output,externalRef?}>. El mapa actual buildToolExecutors no es automáticamente un paquete C8. Runner invoca exec.run, clasifica con outcome.ts: accepted/confirmed/unknown, rechazo antes de despacho o fallo sin efecto solo con evidencia explícita. Si se devuelve directamente {output,externalRef}, classifyAdapterResult da unknown. El loader A08 debe conservar esta frontera existente y traducir solo éxito probado a confirmed(value), nunca envolver cualquier Promise resuelta en confirmed. externalRef no equivale a recibo local ni conclusión del job.
 
R01–03: respuesta validada más revalidación positiva permite proponer confirmación de consumo/lectura; el receipt expresa operación registrada, no ausencia de vulnerabilidades. Timeout, abort, revocación después de consumo, respuesta inválida, pérdida de persistencia: unknown/reconcile, sin emitir otra delegación automáticamente. Si rechazo anterior al dispatch está probado, usar taxonomía existente. Un HTTP 4xx por sí solo no prueba ausencia de efecto. W04 devuelve 202: aceptación de trabajo no equivale a resultado scanner; observar R08 y outbox existentes. Distinguir confirmación de alta del job de confirmación de auditoría. El C8 actual no lleva un discriminante outcome en el resultado; cualquier mapeo debe acordarse con A08. Para futuros W04/efectos asíncronos, no asumir que la interfaz actual representa toda semántica sin resolver esa cuestión.
 
Runner.runWithResult exige claim (CAPABILITY_RESULT_REQUIRES_CLAIM) y receipt estructurado confirmado, JSON serializable hasta 65536 bytes, ligado a contrato/tenant/owner/operation/step/claim/binding. Por tanto las cinco primitivas puras P03–P07 no pueden usar sin más la vía actual runWithResult; A07/A08 deben confirmar cómo registran resultados de lectura pura, sin fabricar efectos para obtener claim. Los outputs declarados son records de metadata, no validador automático.
 
SDK alpha.3 tiene AbortController interno y timeout, no recibe signal externo del C8 en Options ni método governedRead. Bridge padre tampoco recibe signal en read. Antes de dispatch comprobar abort; tras dispatch abort no prueba no efecto. Revisar cómo propagar señal mediante adaptador fetch ya inyectable o modificación mínima del SDK en MT08 (solo hijo y tras revisión); no inventar un cancelador ni afirmar cancelación real. Reconciliación previa a nuevo envío.
 
## 7. Correspondencia provisional para las 51 referencias de MT02
Los verbos/familias siguientes son elecciones editoriales candidatas para MT04, no política ni contrato publicado. Todos usan enums existentes. No se crean IDs nuevos ni se asignan permisos. R01–03: A (puente); R04+ etc: B–F según MT02; L excluido.
| Referencias MT02 | actionType propuesto | family propuesta | Forma de integración / dependencia |
|---|---|---|---|
| R01,R02,R03 | Read | SOFTWARE | Descriptor existente; resolver contexto/claim/receipt |
| R04,R05,R06,R07,R08 | Retrieve | SOFTWARE | SDK o API; diferenciar paginado/individual de delegación por activo |
| R09 | Read | DATA | SDK presupuesto, consulta scoped |
| R10 | Read | SOFTWARE | SDK policy, no cambiar control |
| R11 | Retrieve | DOCUMENTS | SDK report, revisar minimización y auditoría |
| R12,R13 | Retrieve | DOCUMENTS | API evidencia; metadatos/versión redactada |
| R14,R15,R16 | Retrieve | ANALYTICS | Proyecciones/logs, no duplicar observer |
| R17,R19,R20,R22,R23 | Retrieve | DATA | API casos, evaluación, brecha, propuesta, grant |
| R18 | Retrieve | RESEARCH | Fuentes versionadas, no compliance automático |
| R21 | Retrieve | SOFTWARE | Proyección workspace técnica |
| R24 | Validate | SOFTWARE | Verificación de cadena local |
| P01,P02 | Validate | SOFTWARE | Preflight scoped, efectos auditados, SDK/API |
| P03 | Validate | DATA | Función local Python, frontera tipada por decidir |
| P04,P05 | Transform | DATA | SBOM observado, no reescribir en TS |
| P06 | Analyze | DATA | Comparación de observaciones |
| P07 | Classify | ANALYTICS | triage-v1 con instante explícito |
| P08 | Validate | SOFTWARE | Snapshot verificado por API |
| W01,W02,W03 | Create | SOFTWARE | Alta/propuesta/snapshot con efecto, API |
| W04 | Execute | SOFTWARE | SDK submitAudit, gates, aceptación asíncrona |
| W05 | Update | SOFTWARE | SDK cancelJob, revisión vigente |
| W06 | Create | DOCUMENTS | Informe persistido, API |
| W07 | Create | DATA | Propuesta de revisión, no aprobación |
| W08 | Create | DATA | Observación antifraude, no verificación identidad |
| W09,W10,W11 | Create | DATA | Inventario/evaluación/control con efecto; no familia COMPLIANCE (futura) |
| W12,W13 | Create | DATA | Expediente privacidad/brecha, no aplicar |
| W14 | Create | DATA | Abrir caso incidente |
| W15 | Update | DATA | Transición condicionada a evidencia |
| W16,W19 | Create | SOFTWARE | Solo lab; excluidas de paquete inicial |
| W17 | Create | DOCUMENTS | Propuesta nota técnica, no commit |
| W18 | Create | DOCUMENTS | Custodia evidencia, referencia server-only |
Cobertura: R01–R24 (24), P01–P08 (8), W01–W19 (19), total 51. Es posible que un verbo distinto encaje tras revisión del contrato/política; en particular, actionType definido hace que CapabilityRunner.authorize llame canExecuteAction(...,"execute"), no canExecuteTool. No añadir actionType por estética sin comprobar reglas PDP, allowedTools y test C1. Los 16 verbos son Discover/Search/Retrieve/Read/Write/Create/Transform/Analyze/Classify/Validate/Communicate/Publish/Execute/Update/Delete/Monitor. Familias permitidas WEB/RESEARCH/DOCUMENTS/DATA/CONTENT/CREATIVE/COMMUNICATION/SOCIAL/CRM/SALES/MARKETING/SOFTWARE/DATABASE/AUTOMATION/ANALYTICS. COMPLIANCE figura solo FUTURE_FAMILIES; SECURITY no es enum. Mantener especificidad en tags y documentación.
 
## 8. Instalación, bundle, versiones y wireado
- Padre package.json fija @agntia/ciberseguridad file:vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz; hijo typescript/package.json alpha.3, Node>=22 y exports ., /hono, /agent-tools. No se ha comparado binario alpha.2 con alpha.3 ni ejecutado compatibilidad. Decisión de versión para MT08. No importar rama C04 sin verificar divergencia.
- InstallManifest hijo permite assets.read/findings.read/jobs.read/notes.propose; HostIdentity permite además reports.read en vez de notes.propose; Delegations.use y SDK governedRead solo las tres lecturas. El conjunto común inicial es de tres. No ampliar allowlist para R11 o W17.
- child-inventory requiere 16 filas únicas y estado manifest-observed con SHA/package/version/distribution; child-selection fija SHA/version; reconcileChildBindings comprueba tenant bundle fresco, publicación esperada y digest(contract) por capabilityId; relee y reautoriza. Retorna authority:none, installable:false, implementationVerified:false. No usar su retorno como autorización.
- Registry.register normaliza esquema, misma forma idempotente, colisión distinto contrato mismo ID. No registro doble por bridge antiguo y C8; migración A08 debe tener un único origen de contrato/ejecutor. Versionar no permite overwrite por sí solo.
- Selección → instalación física pinada → registro C8 → publicación bundle → propuesta C4 → C5/PDP → runner/claim → executor C8/bridge → SDK/hijo → receipt/proyección. Si etapa falta, fail-closed; ninguna ruta directa Fast/LLM/MCP.
- C7: sopStepSchema.tool enum cerrado, allowedTools mismo enum. sopCapabilityFence fija digest por step.tool y bundle/publication revision; governedSopPath solo rutas admitidas. No poner IDs cyber en tool, params, computer_command o llm_generate como atajo. SOPs candidatos MT02 se mantienen documentación hasta que A07 produzca capabilityId registrado y adaptador gobernado.
- CyberEventRelay y cognitiveSecurityProjector existentes: poll por tenant/consumer, validar hash, orden/identidad, persistir local en transacción, ACK posterior, dedupe y reintento ACK pendiente. Proyector privado con evidence receipt, epistemic reported_fact, coverage not_reported. No convertir outbox en otra capability ni crear otro bus. Correlacionar con claim sin copiar token/findings crudos. Revisar lista cerrada de eventos antes de ampliar; A08 PS4 activa relé.
 
## 9. Pruebas de aceptación a entregar al consumidor C1 / MT09 (propuestas, NOT_RUN)
1. validateCapabilityPackage con tres IDs y 3 ejecutores, rechazar extra/missing/duplicate/version 2 de contrato. Schema original importado, no duplicado.
2. Paquete y SDK fijados por SHA/digest; dos builds reproducibles; rechazo de versión/digest/procedencia distintos. No registrar antes de validación.
3. Identidad: dos empresas, mismo actor o IDs parecidos, recurso cruzado, grant caducado/revocado, política cambiada, token incorrecto, operación concurrente de mismo actor. Sin acceso ni consumo para empresa/actor no autorizados.
4. Input: {} válido; tenantId/token/resourceId/extra inválidos; output minimizado y estados desconocidos/repetidos rechazados. Señal abort pre y post dispatch.
5. Efecto: consumo único y claim CAS, PDP deniega, approval ligada a exacto input si exige; no retry tras timeout/unknown ni duplicado tras replay.
6. Confirmación: receipt ligado a digest/tenant/claim; sin receipt si respuesta inválida o límite excedido; conservar reconciliación. Verificar distinción 202 y trabajo completado.
7. Activación: paquete instalado no habilitado, empresa A publicada ejecuta con recibo, B sin bundle denegada; cambio bundle/digest invalida paso. C7 ejecuta SOP sólo después de productor.
8. Outbox: no ACK antes de commit, hash/tenant/orden, duplicados, recuperación ACK y proyección privada. No garantías de seguridad.
9. Puras: schema de entrada/salida y reproducibilidad con instante fijo, sin falso claim de escritura; resolver vía de recibo.
10. Suite existente del padre y del hijo, sin activar customer execution. Pruebas actuales de C8 inspeccionadas; no se ejecutaron. 
   
## 10. Bloqueos entregables al productor (no órdenes al padre)
B1 A07: SOP capabilityId y adaptación gobernada no acreditados.
B2 A08: composición server-only de contexto/grant/resource por claim; no identidad fabricada ni tokens modelo.
B3 A08: traducción C8 output/externalRef a outcome/receipt conservando unknown/accepted y tratamiento de puras; no confirmed indiscriminado.
B4 A08/owner: efecto estructurado delegation.consume, requiresApproval/policy binding y actionType; confirmar matriz exacta, no downgrade.
B5 MT08: alpha.2/alpha.3, digest/provenance, propagación abort y revisión de rama instalable. 
B6 A08/C1: loader, bundle publicado, registro único, E2E dos tenants, relé activado con ACK durable. 
B7 A05/A08: ruta humano/Slow con identidad autorizada, sin confundir actor y agente.
Estos puntos describen dependencias del trabajo general ya planificado, no petición de crear una arquitectura especial para ciberseguridad. Si no se resuelven, no activar. 
   
## 11. Bitácora, siguiente turno y límites
MT03 termina correspondencia estática de 51 referencias, no manifiesto ejecutable. Elecciones provisionales de verbos/familias y external_write documentadas para revisión, no código. Se releyó MT02, se comprobaron ambos HEAD main, se inspeccionaron archivos concretos y pruebas C4/C5/C8. No se ejecutó Zod ni tests, no se verificó artefacto binario ni entorno. Una búsqueda de ruta execution.ts dio 404; se localizó execution-context.ts correcto por árbol. Búsqueda de ramas A07/A08 no concluyente. No cambios de /agente, código del hijo, servicios ni permisos. Rollback documental: revertir solo este commit. 
MT04: formalizar léxico y taxonomía con IDs existentes, conceptos padre/hijo, mapping de verbos y entidades, separación de capacidad/SOP/skill/evidencia, y resolver duplicados semánticos sin modificar enums ni permisos. Conservar los bloqueos hasta que sus productores aporten evidencia.
