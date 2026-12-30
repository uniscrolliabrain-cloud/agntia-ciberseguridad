# MT04 — Ontología, taxonomía y léxico común de capacidades
Fecha 2026-12-10 UTC. Estado: EDITORIAL_CROSSWALK_COMPLETE / NOT_PUBLISHED / NOT_RUNTIME_VERIFIED / NO_GO producción.
Base padre main: a3def598a81fa249099e3dd7b7308de00fd20ca3. Base hijo main: 5b89e624051d04f7416b4b1b4c8d673ea5bff402. Continuidad MT03 a68a022b7f6eafffd3b44568223df9fbcd09b3b5. Rama campaign/capability-export-c8. No modificaciones funcionales, no registro, no cambio de permisos, sin escritura en /agente.
 
## 1. Fuentes canónicas contrastadas
En /agente, SHA anterior:
- packages/domain/src/semantic-lexicon.ts: semanticFamilySchema, semanticIdentitySchema, semanticReferenceSchema, semanticBindingSchema, semanticLexiconSchema, indexSemanticLexicon y resolución por revisión.
- packages/domain/src/ontology.ts y ontology-seed.ts: OntologyBundle congelado, CapabilitySpec y CognitiveSpec declarados, validateAgainstMetamodel e isCanonicalSlug. ontology-instance-validation.ts: verifica tenant, kinds, instancias, aristas y duplicados; devuelve authority:none; no persiste.
- packages/domain/src/actions.ts, taxonomy.ts, policy.ts, capability.ts y actor.ts (MT03 y MT04): verbos, familias, permisos, contratos e identidad distintos.
- packages/domain/src/cognitive-reference.ts, assignment.ts, representation-ontology.ts: referencia cognitiva, read model transversal de asignaciones y representaciones; no autoridad.
- docs/actors/capabilities/06-LEXICON-CROSSWALK.md y ontology-crosswalk.json: 217 registros editoriales de workspaces, IDs nativos conservados, semanticIdentity null cuando no se resuelve. En el JSON leído no se encontraron registros que contengan ciberseguridad/cyber/security; no afirmar cobertura de todos los catálogos del padre.
- docs/auditoria-integral-30-angulos/31-lexico-y-contratos-transversales/01-CROSSWALK-REAL-CODIGO.md: separación explícita entre acción semántica, policyAction, capabilityId, familia taxonómica y dominio.
- docs/miniaudits/09-kernel-cognitivo/09z-fundamentos.md: vocabulario estático, compilado, no reescrito por runtime. Es histórico: describe capabilityId en SOP que main actual no admite (MT03); código prevalece.
- tests/viva-representation-ontology.test.ts y tests/trans02-ontology-registry-integrity.test.ts: pruebas existentes de colisión, origen, revisión, representación y aprobación; leídas, no reejecutadas.
En hijo:
- docs/factory/02-LEXICO.md: Signal ≠ Finding ≠ Incident ≠ RemediationProposal ≠ ApprovedAction; ScanRequested ≠ ScanCompleted; cobertura declarada ≠ medida; observación no concede autoridad.
- docs/campanas-cy-v2/ALINEACION-CONCEPT-MASTER.md: 10 dominios conceptuales, varios parciales/ausentes. No convertir visión en inventario de capacidades realizadas.
- MT01 fuentes y MT02 matriz de 51 referencias, MT03 contratos C1/C4/C5/C7/C8 y bloqueos B1–B7.
 
## 2. Cinco ejes que jamás deben colapsarse
| Eje | Contrato del padre | Ejemplo | No significa |
|---|---|---|---|
| Dominio | semantic family domain (key canónico) | ciberseguridad, contexto especializado | taxonomyFamily ni autorización |
| Identidad semántica | SemanticIdentity {family,key} | {family:"capability",key:"security.assets.read"} | registro ejecutable ni identificador de instancia |
| ID ejecutable | CapabilityContract.id + version/digest | security.assets.read / 2.0.0 (descriptor actual) | permiso, contrato completo o activación |
| Clasificación | ActionType + TaxonomyFamily | Read / SOFTWARE | pureza del efecto ni permiso read |
| Autorización | policyAction, policyResource, actor/tenant y PDP | acción execute sobre action con capabilityId y rol vigentes (ruta actual con actionType) | acción semántica Read ni pertenencia a departamento |
semanticFamilySchema tiene 20 valores: tenant, domain, entity, actor, capability, skill, pattern, sop, pipeline, event, card, app, metaapp, workspace, view, component, intent, interaction, ui-state, evidence. Esto NO es taxonomyFamilySchema de 15 familias. CapabilitySpec (ontology.ts) exige actionType y family, cognitive default {}; CapabilityContract los admite opcionales. No insertar campos cognitive, semanticIdentity, domainId, source o authority dentro de CapabilityContract como si fueran parte de su schema. Usar sus mecanismos existentes y mantener referencias documentales hasta que el productor apruebe.
 
BASE_VOCABULARY: entities actor/user/agent/tool/resource/goal/event; relations uses/accesses/governs/requires/belongs_to/triggers; capabilities read/write/execute_tool/approve/plan/reason (kinds ontológicos, no equivalencia de IDs ejecutables). No añadir "security" a los enums del kernel. No registrar en bootstrap nuevos kinds desde este informe. Las denominaciones de objeto que aparezcan en la matriz son etiquetas semánticas candidatas; comprobar colisiones y publicación antes de promoverlas a kind/identity.
 
## 3. Identidad, binding y alcance: reglas literales
SemanticIdentity: family enum, key slug canónico ^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$ (sin normalizar nativeId). SemanticBinding: semantic, source, nativeId; source slug o workspace numerado admitido, nativeId opaco, sin espacio exterior/control. Lexicon: schemaVersion "1.0", revision positiva segura, bindings <=10000. Dentro de un origen y familia no puede repetirse nativeId ni semantic.key. El mismo key en dos fuentes se admite como dos bindings explícitos; el mismo alias nativo en una fuente no permite dos significados. Resolve exacto devuelve null si no hay match. No fallback por slug, prefijo, mayúsculas, traducción o similitud; atRevision rechaza otra revisión.
SemanticReference: semantic, tenantId, instanceId, revision string. CognitiveRef: tenantId, kind ∈ event/thought/entity/memory/card/document/receipt, id y revision entera positiva. Son tipos distintos; no convertir semántica editorial en evidencia. La revisión de léxico, revisión de instancia, versión de contrato, digest de contrato, revisión de bundle y SHA artefacto tienen espacios diferentes. No usar tenant global, placeholder o actor inferido en referencias reales.
 
### 3.1 Primeras tres identidades canónicas candidatas
Los tres IDs de padre y tres nombres de hijo se observaron en security-v2/capabilities.ts y Delegations.use. La equivalencia es funcionalmente específica al puente gobernado (recurso servidor y token de un uso), no a cualquier GET que mencione asset/finding/job. Se propone source "agente" y "agntia-ciberseguridad" para este crosswalk; son namespaces editoriales a confirmar con el productor, no fuentes publicadas verificadas. No se asigna revisión real del léxico: la revisión 1 del siguiente fixture es solo local de ejemplo y no se debe importar como lexicon activo. Ejemplo fiel al schema existente; no nuevo schema:
 
```json
{
  "schemaVersion": "1.0",
  "revision": 1,
  "bindings": [
    {
      "semantic": {
        "family": "capability",
        "key": "security.assets.read"
      },
      "source": "agente",
      "nativeId": "security.assets.read"
    },
    {
      "semantic": {
        "family": "capability",
        "key": "security.assets.read"
      },
      "source": "agntia-ciberseguridad",
      "nativeId": "assets.read"
    },
    {
      "semantic": {
        "family": "capability",
        "key": "security.findings.read"
      },
      "source": "agente",
      "nativeId": "security.findings.read"
    },
    {
      "semantic": {
        "family": "capability",
        "key": "security.findings.read"
      },
      "source": "agntia-ciberseguridad",
      "nativeId": "findings.read"
    },
    {
      "semantic": {
        "family": "capability",
        "key": "security.jobs.read"
      },
      "source": "agente",
      "nativeId": "security.jobs.read"
    },
    {
      "semantic": {
        "family": "capability",
        "key": "security.jobs.read"
      },
      "source": "agntia-ciberseguridad",
      "nativeId": "jobs.read"
    }
  ]
}
```
 
Solo estos seis bindings candidatos están justificados por la correspondencia explícita del bridge. Los otros 48 tienen semanticIdentity/capabilityId sin resolver. No asignar ID por derivación automática de verbo + objeto. R/P/W son claves de auditoría. El source nativo del endpoint no es la URL y el source nativo del SDK no es un permiso. La familia "entity" no se usa para alias de capability. El descriptor requiresDelegation no es parte de CapabilityContract.
 
## 4. Glosario operacional padre/hijo (semántica, no nuevos modelos)
| Término nativo o conceptual | Significado compartido | Fuente / límite |
|---|---|---|
| Tenant / empresa | Frontera empresarial padre; tenantId verificado via sesión/contexto | actor.ts, policy.ts; el hijo usa scope técnico y no gestiona organización |
| Actor / principal | Identidad ejecutora verificada; humano o agente; binding del hijo no equivale automáticamente al actor | actor.ts, host_bridge.py, auth.py |
| Agente / persona / rol / runtime | Persona Pedro describe función profesional, roleId permisos, runtimeId instancia, actorId identidad causal; no confundir | actor.ts; SecurityIdentity requiere agentId y policyRevision además de actorId |
| Dominio / familia | Ciberseguridad es dominio; SOFTWARE/DATA/etc familias transversales | semantic-lexicon.ts, taxonomy.ts |
| Asset / target | AssetPublic identifica activo registrado y target_ref; target es configuración autorizada, no dominio libre | contracts.py, service.py; recurso padre no equivale automáticamente a asset |
| Grant / consent / delegation | Consent referencia autorización de alcance; grant trabajo/perfil/límites; delegation token de un uso; C5 decide operación del padre | service.py, agents/capabilities.py; no confundir aprobación y credencial |
| Snapshot | Adquisición acotada de material técnico, hash/revisión ligados al grant | snapshots.py; no backup ni clon empresarial |
| Signal / observation | Señal pasiva o resultado observado con procedencia | events/ingest.py, findings/normalize.py; no incidente ni prueba de exploit |
| Finding | Hallazgo de herramienta/revisión con identidad estable por tenant/asset y contexto | findings/store.py, risk.py; sospecha ≠ confirmado |
| Severity / risk / priority | Severidad reportada; score/priority determinista con política triage-v1 y contexto | risk.py; unknown ≠ low; riesgo no implica explotación |
| Evidence / artifact / document | Evidencia custodiada y referenciada; artifact/document padre requiere su propio vínculo y ACL | evidence/vault.py, CognitiveRef; no copiar originales ni deducir identidad por nombre |
| SBOM / component / inventory | Observaciones de componentes con procedencia, versión y cobertura limitada | sbom.py, sbom_validation.py; inventario no demuestra deployment/licencia |
| Job / task / assignment | Job técnico hijo; tarea durable padre; Assignment es vista sobre task/goal/monitor/approval/sop | jobs/store.py, assignment.ts; no crear segundo scheduler empresarial |
| Preflight / audit request / scan | Verificación previa / aceptación de trabajo / ejecución técnica | service.preview, JobStore.submit, StaticScanner.scan; son tres hechos distintos |
| Report | Informe persistido de alcance, resultados y cobertura | reports.py; no auditoría independiente por sí mismo |
| ReviewProposal / approval | Propuesta de revisión de hallazgo vs decisión exacta de autoridad humana | reviews.py, C5/C6; no permitir aprobar desde modelo |
| Incident / containment | Caso de incidente con evidencia; acción de contención distinta y lab en estado actual | governance/incidents.py; no confirmar resolución por estado de job |
| RemediationProposal / retest | Propuesta sintética y prueba posterior; no cambio de producción | governance/remediation.py; retest no garantiza cobertura global |
| PrivacyRequest / breach | Expediente y clasificación declarada; no aplicar derechos ni notificar automáticamente | governance/privacy.py; no certificación jurídica |
| FraudObservation / verification | Señales y atestación humana por canal | governance/fraud.py; no identidad verificada automáticamente |
| LegalInventory / assessment / control | Inventario, evaluación candidata y registro de control con evidencia | governance/legal.py; no certificación regulatoria |
| Budget / reservation / settlement | Límite/consumo/reserva/liquidación técnica | billing/reservations.py; no autoriza gastar ni cambiar cap |
| Capability / executor | Operación tipada versionada; función determinista C8 que ejecuta bajo runner | capability.ts, capability-package.ts; no tool arbitraria |
| Skill / SOP / pattern / pipeline | Skill conocimiento/mecanismo de habilidad según contrato del host; SOP procedimiento publicado; pattern reutilización procedimental; pipeline composición ordenada | semantic-lexicon.ts y C7; no llamar skill a todo método ni asumir que exista binding ejecutable |
| Event / receipt / cognitive card | Hecho registrado; recibo runtime confirmado; representación cognitiva con fuente y visibilidad | event-relay.ts, cognition-adapter.ts, capability-runner.ts; no equivalencias por coincidencia de ID |
| Correlation / causation / trace / event / idempotency | Correlación de operación, causalidad, traza, identidad de evento, clave de claim | docs/factory/02-LEXICO.md; preservar nativos, no sustituir |
| Workspace / view / interaction | Representación e interacción, no acceso por sí misma | representation-ontology.ts; las relaciones de descubrimiento no conceden autoridad |
| Coverage / guarantee / verification | Cobertura medida o desconocida; resultado de evidencia particular; no garantía general de seguridad | bridge devuelve coverage:not_reported, securityGuarantee:false |
 
## 5. Taxonomía de las 51 referencias (propuesta editorial v1)
Se preserva MT03 y se concreta un objeto semántico candidato por fila. Estas etiquetas NO se registran como entityKind, no se asignan a PolicyResource y no se convierten en instancias. La clasificación describe intención observable, no el efecto de transporte; por ejemplo Read puede consumir delegación (D). Los valores de efecto/grupo se copian de MT02. Los verbos y familias son enums existentes; no hay family SECURITY ni COMPLIANCE activa. 
| Ref | Operación MT02 | actionType | family | Objeto conceptual candidato | Efecto / grupo | ID padre observado |
|---|---|---|---|---|---|---|
| R01 | Inventario de activo autorizado | Read | SOFTWARE | security.asset | D / A | security.assets.read |
| R02 | Hallazgos por activo autorizado | Read | SOFTWARE | security.finding | D / A | security.findings.read |
| R03 | Trabajos por activo autorizado | Read | SOFTWARE | security.job | D / A | security.jobs.read |
| R04 | Listar inventario paginado | Retrieve | SOFTWARE | security.asset | R / B | — |
| R05 | Consultar activo por referencia | Retrieve | SOFTWARE | security.asset | R / C | — |
| R06 | Listar hallazgos paginados | Retrieve | SOFTWARE | security.finding | R / B | — |
| R07 | Consultar historial de hallazgo | Retrieve | SOFTWARE | security.finding | R / C | — |
| R08 | Consultar estado individual de trabajo | Retrieve | SOFTWARE | security.job | R / B | — |
| R09 | Consultar presupuesto | Read | DATA | security.budget | R / B | — |
| R10 | Consultar controles agénticos | Read | SOFTWARE | security.control | R / B | — |
| R11 | Consultar informe | Retrieve | DOCUMENTS | security.report | R* / B | — |
| R12 | Consultar metadatos de evidencia | Retrieve | DOCUMENTS | security.evidence | R / C | — |
| R13 | Leer evidencia redactada | Retrieve | DOCUMENTS | security.evidence | R* / C | — |
| R14 | Consultar logs operacionales | Retrieve | ANALYTICS | security.operational-log | R / C | — |
| R15 | Consultar tablero técnico | Retrieve | ANALYTICS | security.telemetry-view | R / C | — |
| R16 | Consultar investigación de trabajo | Retrieve | ANALYTICS | security.telemetry-view | R / C | — |
| R17 | Consultar casos de gobierno | Retrieve | DATA | security.governance-case | R* / C | — |
| R18 | Consultar fuentes normativas registradas | Retrieve | RESEARCH | security.source-catalog | R / C | — |
| R19 | Consultar evaluación legal | Retrieve | DATA | security.assessment | R* / C | — |
| R20 | Consultar expediente de brecha | Retrieve | DATA | security.breach | R* / C | — |
| R21 | Consultar vista de workspace técnico | Retrieve | SOFTWARE | security.workspace-view | R / C | — |
| R22 | Consultar propuesta de revisión | Retrieve | DATA | security.review-proposal | R / C | — |
| R23 | Consultar concesión de alcance | Retrieve | DATA | security.work-grant | R / C | — |
| R24 | Verificar integridad de auditoría | Validate | SOFTWARE | security.audit-chain | R / C | — |
| P01 | Evaluar preflight de auditoría | Validate | SOFTWARE | security.audit-preflight | R* / B | — |
| P02 | Explicar permiso de delegación | Validate | SOFTWARE | security.delegation | R / C | — |
| P03 | Validar SBOM CycloneDX 1.5 | Validate | DATA | security.sbom | P / D | — |
| P04 | Importar componentes observados | Transform | DATA | security.sbom | P / D | — |
| P05 | Construir SBOM observado | Transform | DATA | security.sbom | P / D | — |
| P06 | Comparar inventarios de componentes | Analyze | DATA | security.component-inventory | P / D | — |
| P07 | Evaluar prioridad de hallazgo | Classify | ANALYTICS | security.finding | P / D | — |
| P08 | Verificar snapshot | Validate | SOFTWARE | security.snapshot | R / C | — |
| W01 | Registrar activo | Create | SOFTWARE | security.asset | W / E | — |
| W02 | Proponer concesión de alcance | Create | SOFTWARE | security.work-grant | W / E | — |
| W03 | Adquirir snapshot autorizado | Create | SOFTWARE | security.snapshot | W / E | — |
| W04 | Solicitar trabajo de auditoría estática | Execute | SOFTWARE | security.job | W / E | — |
| W05 | Cancelar trabajo | Update | SOFTWARE | security.job | W / E | — |
| W06 | Crear informe reproducible | Create | DOCUMENTS | security.report | W / E | — |
| W07 | Proponer revisión de hallazgo | Create | DATA | security.review-proposal | W / F | — |
| W08 | Registrar observación antifraude | Create | DATA | security.fraud-observation | W / F | — |
| W09 | Crear inventario de cumplimiento | Create | DATA | security.compliance-inventory | W / F | — |
| W10 | Preparar evaluación normativa | Create | DATA | security.assessment | W / F | — |
| W11 | Registrar control con evidencia | Create | DATA | security.control-record | W / F | — |
| W12 | Proponer solicitud de privacidad | Create | DATA | security.privacy-request | W / F | — |
| W13 | Registrar posible brecha | Create | DATA | security.breach | W / F | — |
| W14 | Abrir incidente | Create | DATA | security.incident | W / F | — |
| W15 | Transición de incidente | Update | DATA | security.incident | W / F | — |
| W16 | Proponer contención | Create | SOFTWARE | security.containment-proposal | W / L | — |
| W17 | Proponer nota técnica | Create | DOCUMENTS | security.note-proposal | W / F | — |
| W18 | Crear evidencia bajo custodia | Create | DOCUMENTS | security.evidence | W / E | — |
| W19 | Planificar remediación sintética | Create | SOFTWARE | security.remediation-proposal | W / L | — |
 
Comprobación de estructura realizada por script de preparación del informe: 51 filas R/P/W de MT02, 51 claves únicas y cobertura 1:1, todos los verbos/familias incluidos en los conjuntos de enums leídos, slugs de objeto válidos según regex, seis bindings sin colisiones por source/family/nativeId ni source/family/key. No fue ejecución de Zod ni tests del repositorio. Recuento de verbos: {"Analyze":1,"Classify":1,"Create":16,"Execute":1,"Read":5,"Retrieve":18,"Transform":2,"Update":2,"Validate":5}. Recuento de familias: {"ANALYTICS":4,"DATA":19,"DOCUMENTS":6,"RESEARCH":1,"SOFTWARE":21}. Objetos conceptuales distintos: 30. Estas cifras cuentan referencias candidatas, no capacidades publicadas. El C8 solo admite contratos aprobados; actionType cambia ruta de autorización en runner, por lo que toda asignación debe ser aceptada por A08/PDP antes de materializarse. No introducir permisos desde esta tabla.
 
## 6. Resolución de colisiones y falsos sinónimos
| Colisión aparente | Decisión de normalización |
|---|---|
| assets.read vs listar assets vs get asset | R01 delegado a recurso servidor; R04 paginado; R05 individual con referencia. Mantener tres semánticas candidatas; solo R01 binding conocido. |
| findings.read vs list vs history | R02 proyección minimizada por activo, R06 listado paginado y R07 historial. No fusionar por prefijo ni ampliar scope. |
| jobs.read vs job(id) | R03 colección delegada y R08 estado individual. No mapear result_hash hijo a receipt padre; bridge no lo proyecta. |
| audits.preview vs submit vs scanner completed | P01 preflight (no escanea); W04 aceptación durable; final depende de job y evidencia; no un alias "audit done". |
| delegation.explain vs delegation.use | P02 dry_run no consume; R01–03 consumen. No deducir aprobación del preflight. |
| notes.propose vs note commit | W17 propone; commit privilegiado, no alias. |
| grant de trabajo vs permiso PDP vs approval | tres decisiones distintas y scopes diferentes; no equivalencia de IDs. |
| informe JSON/HTML/CSV | Una operación de lectura R11 con formatos, no tres capacidades. Render no es Publish. |
| 4 scanners | Variantes cerradas W04; separar contratos solo por diferencia demostrada de alcance/efecto/salida/coste, no marketing. |
| SBOM validate/import/build/diff | P03–06 separadas por pre/postcondición; no convertir import_observed en adquisición real de activo. |
| triage vs revisión humana | P07 cálculo de prioridad; W07 propuesta de revisión; confirmar/suprimir/verify_fixed no se decide automáticamente. |
| snapshot vs backup | P08 verifica snapshot de auditoría; backup/restore lab no prueba recuperación de empresa. SOP 21.04 sigue unmapped. |
| incidente vs brecha vs finding | Objetos diferentes; una brecha puede referir un caso, no se deduce automáticamente. |
| containment vs remediation | W16/W19 lab separados; ningún alias a operación real. |
| inventory de componentes vs inventario de cumplimiento | P04/P05 datos técnicos observados, W09 expediente jurídico declarado. |
| controles agénticos vs controles normativos | R10 lee policy epoch; W11 crea registro de evidencia de control, no modifica PDP. |
| card vs evidence vs receipt | Una tarjeta representa evidencia o resultado, no sustituye recibo ni registro técnico. |
 
## 7. Semántica de estados y evidencias
Mantener estado nativo + interpretación explícita, sin coerción a succeeded:
| Estado / término | Interpretación permitida |
|---|---|
| DECLARED | Declaración técnica; no instalación. |
| INSTALLED | Artefacto instalado/registrado según mecanismo verificado; no bundle ni permiso. |
| CONNECTED | Ejecutor y servicio conectados con contexto; no prueba de ejecución integral. |
| VERIFIED | Pruebas específicas con evidencia SHA/entorno; no aprobación productiva. |
| ENABLED | Empresa publicada y habilitada por el padre; no autorización automática para cualquier actor/activo. |
| pending / running | Job técnico en espera / ejecutándose, no resultado. |
| completed | Job técnico terminó; cobertura debe verificarse por separado. |
| partial | Resultados parciales; no convertir a completed o succeeded. |
| failed / cancelled / blocked | Resultado nativo; no implica que no hubo efectos. |
| reconciliation_required | Estado incierto a conciliar, no retry automático. |
| accepted (outcome) | Proveedor aceptó efecto/operación; no confirma conclusión. C5 accepted puede tener receipt de encolado. |
| confirmed (outcome) | Confirmación específica y evidencia vinculada; no garantía de seguridad. |
| unknown (outcome) | No hay prueba suficiente; no éxito/no efecto. |
| suspected / confirmed (finding) | Estado del hallazgo; confirmed no equivale a confirmed de un claim. |
| false_positive / accepted_risk / suppressed / remediated / verified_fixed | Estados de revisión distintos; vencimiento y retest importan; no deducir de ausencia de observación. |
| securityGuarantee=false / coverage=not_reported | Límite explícito del puente; preservar en Fast, cards e informes. |
Assignment.status enum no admite partial ni reconciliation_required como valores directos. Si se proyecta en Assignment, preservar nativeStatus, usar adaptador existente aprobado y no inventar un mapeo de éxito. C8 result output/externalRef tampoco sustituye outcome.ts. MT03 B3 se conserva.
 
## 8. Relaciones y representación (sin registrar grafo)
Relaciones base permitidas del OntologyBundle: uses, accesses, governs, requires, belongs_to, triggers. Ejemplos conceptuales: actor uses tool; policy governs capability (solo si ambos kinds se declaran); capability requires resource/delegación; event triggers SOP si está publicado. Estos ejemplos no son instancias ni grants. No usar labels nuevos "contains-finding", "verified-by", "executes-for" como kind sin definición del productor. Los enlaces técnicos asset_id, snapshot_id, job_id, finding_id, evidence_ids son datos nativos y se preservan; no se publican aristas por inferencia.
RepresentationOntology admite contains entre superficies, represents a domain/entity/capability/skill/sop/card/evidence/ui-state/actor según código actual, supports-intent a intent, offers-interaction a interaction. El crosswalk editorial histórico prohibía actor como target; código actual sí lo admite, pero no es necesario aquí. Event no es target de represents. No crear UI ni mapear Pedro a un ID de workspace inventado. La futura vista de seguridad puede representar R01–03 cuando bindings/visibilidad estén declarados, y ambas vías (humano y LLM) siguen C4/C5; descubrir representación no da permiso para ejecutar.
 
## 9. Léxico para SOP y conocimiento procedural
Un procedimiento describe intención, precondiciones, parámetros autorizados, pasos, resultados esperados y límites. No sustituye a los ejecutores. Las ocho secuencias candidatas MT02 conservan referencias, no se publican como SOP activo ni se inventa ID. Las cinco 21.01–21.05 de campaign/procedural-convergence son material editorial parcial: revisar acceso (R01), verificar permisos (P02 como candidato; el catálogo solo referencia assets.read), auditar autorizado (R02 lectura de hallazgos, no escaneo), verificar backup (sin binding), gestionar incidente (R03 lectura de jobs, no caso/contención). No confundir cada conocimiento con capability. En un futuro SOP C7 cada paso apunta a un contrato real y digest, no a alias de texto. El LLM puede explicar, proponer con evidencia y pedir parámetros de negocio; no aporta tenant, token, grant, policyRevision ni decide aprobación. Pedro/roles y conocimiento empresarial residen en padre; no implementar ahora su entrenamiento.
 
## 10. Criterios de validación futura y handoff MT05
- Ejecutar schema/index reales del padre sobre fixture de seis bindings, confirmar namespace/revision con productor, probar resolución ida/vuelta, caso/espacio/origen distintos, duplicados, revisión incorrecta y ausencia de alias implícito. No publicar el fixture.
- Revisar colisiones con registro efectivo del padre y sus fuentes reales antes de fijar otros IDs. Las 48 referencias restantes no tienen identidad semántica ejecutable aprobada.
- Probar aislamiento de referencias por empresa e instancia, invalidación de publicación, y que un léxico válido no habilita ejecución. Evaluar actionType + allowedTools/PDP en C1.
- MT05 debe tomar esta matriz y MT02/03 para concretar contratos de entrada/salida (validación real), efectos, riesgo, precondiciones, dependencias, idempotencia, resultado y evidencia. Prioridad R01–03; distinguir 7 SDK existentes y los demás grupos. No elevar primitivas ni operaciones lab por defecto.
- Bloqueos B1–B7 MT03 intactos: C7, contexto, outcomes, effect classification, SDK/abort, loader/publicación, identidad humano/Slow. No corregir en padre desde esta campaña.
- Pruebas aún NOT_RUN: no runtime, no Zod ni build, no publicación. Se efectuó una comprobación estructural JS de preparación del documento (conteo, cobertura, enums, slug y unicidad de fixture). No es test oficial ni certificación.
 
## 11. Bitácora
MT04 se entrega como crosswalk editorial documentado sobre SHAs vigentes comprobados. Decisiones de diseño: mantener tres IDs del bridge y seis bindings candidatos, fuente "agente" provisional, usar objetos conceptuales security.* sin registrarlos, clasificar por intención con familias existentes y dejar identidades restantes sin resolver; no duplicar léxico, ontología, contratos ni registry. No se escribió código funcional, no se tocó /agente, no se activó ninguna capacidad, no se modificaron ramas paralelas. El repo hijo conserva su aislamiento técnico. Rollback: revertir este commit documental. La certificación y activación quedan pendientes de sus gates.
