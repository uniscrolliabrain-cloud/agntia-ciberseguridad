# MT06 — Composición de capacidades y procedimientos candidatos
Fecha 2026-12-10 UTC. Estado DESIGN_ONLY / NOT_COMPILE_READY / NOT_EXECUTABLE / NO_GO producción.
Padre main a3def598a81fa249099e3dd7b7308de00fd20ca3; hijo main 5b89e624051d04f7416b4b1b4c8d673ea5bff402, ambos comprobados. Continuidad MT02 a7b3601c, MT03 a68a022b, MT04 b88f0b22, MT05 21742141. Rama campaign/capability-export-c8. No modificar padre ni publicar SOPs.
 
## 1. Alcance y fuentes
Se leen MT02/MT05, el catálogo 21.01–21.05 y procedural.py de campaign/procedural-convergence, pattern-catalog.ts, pattern-compiler.ts, capability-inventory.ts, sop-fence.ts, sop-executor.ts, sop.ts, A07 del padre. Tests existentes inspeccionados por nombre de caso en tests/viva-sop-fence.test.ts del padre y tests/integration/test_cyber_vertical_slices.py y test_reviews_reports.py del hijo. Se proponen composiciones de operaciones existentes: 19 procedimientos editoriales, 18 con referencias, 1 sin binding, 49 de 51 referencias utilizadas como candidatos y 2 excluidas de lab. Esto no es un recuento de capacidades instalables ni SOPs certificados. No se convierte toda función en herramienta. S01–S19 son claves de diseño de este informe, no IDs runtime ni nueva ontología. Se refinan las ocho secuencias previas MT02; no se crean versiones duplicadas de microSOPs de campaña paralela.
 
## 2. Contratos reales de composición del padre
- PatternCatalog.snapshot resuelve bundle fresco, normaliza CapabilityContract y devuelve id/version/digest, inputs/outputs, risk/effects, permissions, preconditions, idempotency, sopCompatible y sopGovernedPath. authority:none. Catalogar o reconciliar NO concede permiso. sopCompatible usa enum tool vigente. Los IDs security.assets.read/findings.read/jobs.read no son admitidos todavía por sopStepSchema.tool en main auditado.
- PatternCatalog.reconcileCandidates resuelve nativeId por source+semantic family capability, después resolveSemanticBinding(lexicon,"capability-registry",semantic). Devuelve unmapped/unavailable/not-sop-compatible/not-sop-executable/catalog-match. **Precisión MT04:** source "agente" era editorial; el namespace efectivo de resolución destino del catálogo es "capability-registry". En MT08 confirmar con productor y validar los tres bindings de destino usando ese namespace en vez de asumir equivalencia "agente"; no publicar ni sustituir léxico por este informe.
- capability-inventory.ts es reconciliador de workspaces numerados, candidateSchema exige sources de regex numerado y ordered:false, status:design-only, authority:none. No forzar el repo hijo en ese inventario ni falsificar un workspace. PatternCatalog.reconcileCandidates admite referencias string, pero no acredita ejecutabilidad. No generar JSON consumible que prometa compilación con IDs sin contrato.
- PatternCompiler.compile: petición estricta {id,name,root:{kind:"pattern",id,version},patterns:[{id,version,parts:[{kind:"step",capabilityVersion,step} o {kind:"pattern",id,version}]}],timestamp}. Expansión secuencial pura, máximo 50 pasos, 200 definiciones/expansiones, profundidad limitada por stack.length>=8, sin ciclos, reutilización de una definición, steps duplicados ni definiciones no usadas; presupuesto JSON 128000 bytes. Pin de contrato y versión, bundleRevision/publicationDigest, digests de patrones y SOP draft active:false. Rechaza referencias futuras en params/prompt/when y claves peligrosas. No ejecuta ni persiste; no inventar un DAG executor.
- sop-fence: comprueba bundle/digests y publicación activa exacta, aprobación de activación distinta de aprobación de borrador, evidencia activationEventId/digest. Solo directReadOnly de siete tools y dos adaptadores runner (save_artifact/code_run) actuales. C7/A07 debe extender forma y ruta gobernada; no añadir cyber a enum manualmente ni usar computer_command/llm_generate/read_web para ejecutar llamadas ocultas. 
- sop-executor: waiting_input/approval, revalidación por paso, runWithResult para adaptadores concretos, skip por when u opcional seguro; unknown no se convierte en skip tolerable. Resultado estructural no_op/partial/completed; la semántica nativa job no debe colapsar a completed del SOP. No afirmar que when y required:false ya resuelven todos los casos de efecto C8; A07 debe certificar.
- C4 propuesta humano/Slow con target versión/digest y authority:none, C5 decide, C8 ejecutor determinista; C1 pruebas dos empresas; B1–B7 MT03 siguen abiertas. Definiciones y organización de SOPs son del padre. El hijo proporciona capacidades y documentación, no Scheduler, Pattern Factory, entrenamiento de Pedro ni autoridad paralela.
 
## 3. Semántica operacional común
Las fases editoriales de conversación (explicación → solicitar parámetro de negocio → propuesta C4 → decisión C5 → ejecución gobernada → espera/recibo → explicación de resultado o bloqueo) no son herramientas ni estado de aprobación. procedural.py de rama paralela solo implementa guard de presentación sobre PresentationFacts, con result_explanation si completed + evidence_ref, execution_update si running + start_ref, explanation si proposed, blocked_explanation en restantes; no dispatch. No reutilizar phase como prueba de efecto. Mantener el vocabulario MT04 y las fronteras MT05.
- En todas las composiciones, input de negocio no contiene tenant, actor, token, grant/policy credentials o destino libre. Resolver referencias y autorización en servidor; cada paso tiene scope, digest, claim y resultado propios cuando corresponda. En S01 {} no permite al modelo elegir recurso; el padre vincula recurso al contexto autorizado por operación, y debe probar que los tres pasos comparten el mismo asset sin cruzar grants.
- Espera durable y aprobaciones son las del padre; no polling libre ni timers del hijo, no usar code_await para jobs cyber (es herramienta Code). R08 y relé son referencias candidatas a observación, no prueba de que exista un adaptador de espera cyber. Si no está conectado, bloquear etapa de espera, no improvisar. C6 y A05/A07 gobiernan revisión. W15/R10 exigen principal humano real, no aprobación que convierte un actor agente en humano.
- R01–03 consumen delegaciones (at-most-once); cada una requiere grant independiente. Para otras lecturas auditadas (R11,R13,R17,R19,R20,P01) conservar efecto de auditoría. Unknown tras dispatch pausa y concilia, no reenvío. W04 devuelve 202 incluso con blocked, no éxito de scan. W14 dedupe case_key + hash no prueba identidad o autorización por sí misma. Reintento por claim, no por texto.
- Las flechas describen dependencia de datos y orden conceptual, no nueva gramática when, ni un ejecutor DAG. Ramas de sólo consulta y escritura deben proponerse por separado según intención. Si una operación requiere aprobación no se encadena implícitamente. Si un paso falta, documentar parcial/bloqueado o no_op según evidencia; no fabricar output para completar siguientes pasos.
 
## 4. Catálogo de procedimientos editoriales
| Ref diseño | Objetivo | Referencias MT05 | Preparación |
|---|---|---|---|
| S01 | Revisión del estado de seguridad de un activo | R01, R02, R03 | A |
| S02 | Consultar inventario y ficha de activo | R04, R05 | B/C |
| S03 | Consultar un trabajo e informe existentes | R08, R16, R11 | B/C |
| S04 | Consultar y preparar revisión de hallazgo | R06, R07, P07, W07, R22 | B/C/D/F |
| S05 | Revisar permisos y alcance vigente | R23, P02, R10 | B/C/HUMAN |
| S06 | Validar y comparar inventario SBOM observado | P03, P04, P05, P06 | D |
| S07 | Preparar y ejecutar auditoría estática autorizada | R09, P01, W03, P08, W04, R08, W06, R11 | E/B/C — BLOQUEADO |
| S08 | Solicitar cancelación de trabajo | R08, W05 | E/B |
| S09 | Consultar evidencia bajo custodia | R12, R13 | C |
| S10 | Incorporar evidencia técnica a custodia | W18, R12 | E |
| S11 | Consultar observabilidad e integridad operativa | R15, R14, R21, R24 | C |
| S12 | Registrar activo y preparar autorización de alcance | W01, W02, R23 | E/C |
| S13 | Registrar observación antifraude | W08, R17 | F |
| S14 | Preparar evaluación y registro de control | R18, W09, W10, R19, W11 | F/C |
| S15 | Preparar expediente de solicitud de privacidad | W12, R17 | F/C |
| S16 | Registrar y consultar una posible brecha | W13, R20 | F/C |
| S17 | Abrir y revisar expediente de incidente | W14, R17, W15 | F/C/HUMAN |
| S18 | Proponer nota técnica de seguimiento | W17 | F |
| S19 | Verificar backup o recuperación | — | UNMAPPED |
 
A = primer candidato solo tres IDs conocidos; B/C = SDK/API pendiente de binding y proyección; D = primitiva interna, frontera pura pendiente; E = operaciones con efectos y gates; F = gobierno posterior; HUMAN = exige actor humano real; UNMAPPED = sin capacidad acreditada. El estado actual de TODOS es design-only. S07 está explícitamente bloqueado para ejecución de cliente por gates. S19 no tiene dispatch. No seleccionar un SOP por similitud de frase si el contrato no coincide. No inferir que 18 procedimientos sean ejecutables por un LLM.
 
## 5. Fichas detalladas
### S01 — Revisión del estado de seguridad de un activo
- **Estado:** A; design-only, authority:none, no publicación.
- **Entrada:** Referencia autorizada de activo en padre; motivo/evidencia de propuesta. Entradas de cada executor {}.
- **Orden y bifurcación:** R01 → R02 → R03, mismo activo fijado; una delegación independiente por operación, tres claims y tres recibos. R01 solo identifica y muestra estado; R02/R03 no dependen de que haya findings.
- **Precondiciones:** C1/C4/C5/C7/C8 + B1–B7; recurso/identidad/grant de cada paso server-only.
- **Resultado verificable:** Resumen de activo, hallazgos observados y trabajos registrados con receipts. Si falta uno: resultado parcial, sin afirmar ausencia de vulnerabilidades. Si identidad cambia: bloquear siguientes pasos.
- **Pruebas de aceptación pendientes:** Caso completo, recurso distinto entre pasos, grant expirado/revocado, segundo token reutilizado, respuesta perdida tras consumo, 100 registros y cobertura desconocida.

### S02 — Consultar inventario y ficha de activo
- **Estado:** B/C; design-only, authority:none, no publicación.
- **Entrada:** Cursor/limit acotados, referencia de activo seleccionada en inventario.
- **Orden y bifurcación:** R04 página autorizada; si hay referencia seleccionada, R05 ficha individual. No recopilar todas las páginas por defecto; no sustituir R01.
- **Precondiciones:** Permiso assets.read y proyección del ámbito de listado; adaptador R05.
- **Resultado verificable:** Página y ficha únicamente si solicitada; cursor nativo y límites explícitos.
- **Pruebas de aceptación pendientes:** Cursor inválido, asset fuera de tenant, página vacía, scope de colección no autorizado.

### S03 — Consultar un trabajo e informe existentes
- **Estado:** B/C; design-only, authority:none, no publicación.
- **Entrada:** Referencia autorizada a trabajo; opcional referencia a informe ya existente.
- **Orden y bifurcación:** R08(job_id) → R16 si se solicita investigación → R11 solo si existe report_id autorizado y vinculación comprobada al trabajo; no asumir que todo job tiene informe.
- **Precondiciones:** jobs.read; reports.read/evidence.read, visibilidad y auditoría de R11.
- **Resultado verificable:** Estado nativo, referencias de evidencia y, si disponible, informe con alcance. Sin nuevo trabajo; partial/blocked/failed se conservan.
- **Pruebas de aceptación pendientes:** Job inexistente, report de otro trabajo/tenant, pérdida de acceso a evidencia, informe no disponible.

### S04 — Consultar y preparar revisión de hallazgo
- **Estado:** B/C/D/F; design-only, authority:none, no publicación.
- **Entrada:** Finding_id/hash, revisión vigente, evidencia, motivo y acción elegible; instante fijo para triage.
- **Orden y bifurcación:** R06 lista autorizada (o referencia de hallazgo conocida) → R07 historial → P07 opcional sobre registro completo y tiempo fijado → W07 únicamente con intención de proponer y evidencia/revisión válida → R22 consulta propuesta.
- **Precondiciones:** findings.read/reviews.propose; no usar la proyección R02 como Finding completo; P07 requiere frontera pura; revisión humana por Reviews.approve, fuera de SOP automático.
- **Resultado verificable:** Historial y prioridad explicable; si se solicita, propuesta pendiente, no hallazgo modificado ni remediación.
- **Pruebas de aceptación pendientes:** Cambio de revisión, evidencia no revisada, retest ausente, excepción expirada, pérdida de respuesta W07 sin duplicar.

### S05 — Revisar permisos y alcance vigente
- **Estado:** B/C/HUMAN; design-only, authority:none, no publicación.
- **Entrada:** Referencia de alcance autorizada; identidad y delegación seleccionadas por servidor.
- **Orden y bifurcación:** R23 si hay grant de trabajo; P02 solo si existe delegación resoluble, sin consumirla; R10 consulta separada del humano autorizado, no paso automático de Pedro. Grant de trabajo y delegación no son equivalentes.
- **Precondiciones:** grants.read; agents.read + scoped operation; R10 require_human agents.manage. No compartir token ni transferir aprobación.
- **Resultado verificable:** Alcance registrado, explicación dry_run, controles solo para humano. No conceder acceso.
- **Pruebas de aceptación pendientes:** Grant vencido, principal agente en R10, ámbito revocado, token no consumido por P02.

### S06 — Validar y comparar inventario SBOM observado
- **Estado:** D; design-only, authority:none, no publicación.
- **Entrada:** Artefacto autorizado CycloneDX1.5, <=2 MiB; snapshot y baseline opcionales con procedencia.
- **Orden y bifurcación:** P03 valida documento → P04 importa observaciones; P05 solo si se dispone de componentes normalizados y snapshot autorizado (no paso necesario de importación); P06 si existe baseline comparable. Rutas alternativas, no secuencia obligatoria de cuatro.
- **Precondiciones:** Frontera Python pura validada, schema local, input fijo y sin red; B3 recibo de lectura pura.
- **Resultado verificable:** Validez estructural, componentes observados/warnings, documento derivado o diferencias; not_observed no equivale a corregido.
- **Pruebas de aceptación pendientes:** JSON/versión inválida, tamaño, nesting, falta de versión, baseline de otro activo, determinismo con entrada fija.

### S07 — Preparar y ejecutar auditoría estática autorizada
- **Estado:** E/B/C — BLOQUEADO; design-only, authority:none, no publicación.
- **Entrada:** Activo y grant aprobados existentes, perfil static_read, herramienta cerrada autorizada, límites y snapshot/revisión/hash fijados.
- **Orden y bifurcación:** R09 consulta técnica opcional si autorizada → P01 preflight → usar snapshot existente verificado o W03 adquisición → P08 verifica → W04 alta del job → espera durable del padre y R08/relé → W06 solo con resultado y alcance aptos → R11 si se requiere lectura de informe. No lanzar otro scan al reanudar.
- **Precondiciones:** Gates de release, identidad, sandbox, evidencia, cuota, permisos de cada operación; A08/B3 semántica 202. Producción NO_GO actual; no habilitar scans reales.
- **Resultado verificable:** Recibo de alta y estado nativo (incluido blocked); resultado solo tras confirmación terminal. Informe puede ser parcial; distinguir estado de auditoría e informe.
- **Pruebas de aceptación pendientes:** Gate bloquea worker, snapshot alterado, revocación, replay misma key, cancelación, partial/failed, informe incompleto y pérdida de ACK.

### S08 — Solicitar cancelación de trabajo
- **Estado:** E/B; design-only, authority:none, no publicación.
- **Entrada:** Job_id autorizado y motivo de cancelar; revisión del servidor.
- **Orden y bifurcación:** R08 revisión vigente → propuesta C4 y decisión C5 → W05 con expected_revision → R08/relé para observar nuevo estado; si terminal previo, no nuevo efecto.
- **Precondiciones:** jobs.read/jobs.cancel, revisión exacta y autorización por efecto. No auto-cancel por análisis LLM.
- **Resultado verificable:** Estado de solicitud/estado observado; SDK no conserva cancel_requested; no afirmar cancelado si running. No rollback.
- **Pruebas de aceptación pendientes:** Revisión obsoleta, job terminal, running, timeout post despacho; reconciliar y no reenviar a ciegas.

### S09 — Consultar evidencia bajo custodia
- **Estado:** C; design-only, authority:none, no publicación.
- **Entrada:** Evidence_id y motivo de acceso; no original ni clave.
- **Orden y bifurcación:** R12 metadatos → R13 solo si existe necesidad autorizada de contenido redactado; resultado a artefacto scoped, no al prompt bruto.
- **Precondiciones:** evidence.read, privacy_guard, integridad, custodia, visibilidad y auditoría.
- **Resultado verificable:** Metadatos, referencia de vista redactada si procede. Respetar deleted/purge_pending y cuarentena.
- **Pruebas de aceptación pendientes:** Otra empresa, key no disponible, evidencia purgada, hash incorrecto, PDF cuarentena, inyección en texto y auditoría.

### S10 — Incorporar evidencia técnica a custodia
- **Estado:** E; design-only, authority:none, no publicación.
- **Entrada:** Artefacto autorizado, MIME admitido, source_job_id opcional; bytes/base64 resueltos server-only.
- **Orden y bifurcación:** Resolver artefacto existente del padre y autorización → W18 → R12 para comprobar metadatos; revisión de evidencia por humano fuera de automatismo.
- **Precondiciones:** evidence.create, policy/clave, <=2 MiB, vínculo de job, clasificación; no purga ni original.
- **Resultado verificable:** Id, hash y estado de custodia (no reviewed por defecto). No confirmar validez de contenido solo por almacenamiento.
- **Pruebas de aceptación pendientes:** Archivo sobredimensionado, tipo inválido, otro tenant, fallo de persistencia, no duplicar tras unknown.

### S11 — Consultar observabilidad e integridad operativa
- **Estado:** C; design-only, authority:none, no publicación.
- **Entrada:** Scope de empresa, cursor/limit para logs; intención explícita de cada consulta.
- **Orden y bifurcación:** R15 resumen técnico; R14 logs acotados si investigación; R21 alternativa de vista agregada (no ejecutar R15 dos veces por defecto); R24 comprobación local si se solicita integridad.
- **Precondiciones:** jobs.read/budget.read/assets.read/logs.read/audit.read según rama; visibilidad de referencias, coste de cadena local.
- **Resultado verificable:** Vista con as_of/freshness/coverage y limitaciones. No salud global, SIEM 24x7, anclaje externo ni certificación.
- **Pruebas de aceptación pendientes:** Sin observaciones, datos stale, permisos parciales, logs expirados, cadena alterada y cadena vacía.

### S12 — Registrar activo y preparar autorización de alcance
- **Estado:** E/C; design-only, authority:none, no publicación.
- **Entrada:** Target_ref preconfigurado, tipo, nombre, propósito, consentimiento/intervalo/límites autorizados.
- **Orden y bifurcación:** Si activo no registrado y alta autorizada, W01 → W02 para alcance solicitado → R23 consulta estado. Si activo/grant ya existe, reutilizar la referencia autorizada; detener si revisión o consentimiento no coincide.
- **Precondiciones:** assets.register/grants.propose/grants.read. Aprobación/revocación de grant vía humana nativa, separación de deberes, no exportar como ejecución libre.
- **Resultado verificable:** Activo registrado y/o grant propuesto; no acceso concedido ni escaneo.
- **Pruebas de aceptación pendientes:** Duplicado target, consent inválido, grant pendiente, aprobador igual al proponente, revocación antes de uso.

### S13 — Registrar observación antifraude
- **Estado:** F; design-only, authority:none, no publicación.
- **Entrada:** Señales declaradas de comunicación y evidence_ref; no descargar ni visitar URL indicada.
- **Orden y bifurcación:** W08 sobre evidencia existente autorizada → R17 consulta caso scoped si solicitada. Verificación humana Fraud.verify fuera del LLM.
- **Precondiciones:** governance.propose/read, evidencia autorizada; minimizar datos de remitente y pago.
- **Resultado verificable:** Caso de señales, no identidad verificada ni fraude confirmado; revisión humana por canal existente.
- **Pruebas de aceptación pendientes:** Evidence inexistente, datos no válidos, necesidad de conocer, señal ambigua y ausencia de verificación.

### S14 — Preparar evaluación y registro de control
- **Estado:** F/C; design-only, authority:none, no publicación.
- **Entrada:** Activo/owner autorizado, declaraciones/unknowns, source_bundle_hash y evidencias.
- **Orden y bifurcación:** R18 fuente local fijada → W09 solo si no existe inventario autorizado → W10 evaluación candidata → R19 consultar estado → W11 si se solicita registrar evidencia de control. Cada creación es propuesta separada, no aprobación automática.
- **Precondiciones:** governance.read/propose, source hash vigente, owner/evidencia verificados; revisión profesional separada.
- **Resultado verificable:** Inventario/evaluación candidata y control no certificado. No conclusión normativa actual ni auditoría legal.
- **Pruebas de aceptación pendientes:** Fuente obsoleta, información insuficiente, review stale, control sin evidencia y no afirmar compliance.

### S15 — Preparar expediente de solicitud de privacidad
- **Estado:** F/C; design-only, authority:none, no publicación.
- **Entrada:** Acción de solicitud, referencias autorizadas, base y propósito, revisiones exactas.
- **Orden y bifurcación:** W12 propuesta con targets y revisiones → R17 consulta restringida. Aplicación/purga/exportación posterior fuera de esta campaña.
- **Precondiciones:** privacy.propose + necesidad de conocer y scopes; no acceder a original.
- **Resultado verificable:** Expediente no ejecutado, backups no reconciliados; no afirmación de derecho satisfecho.
- **Pruebas de aceptación pendientes:** Actor no asignado, evidencia modificada, solicitud duplicada tras timeout, sin borrado ni exportación.

### S16 — Registrar y consultar una posible brecha
- **Estado:** F/C; design-only, authority:none, no publicación.
- **Entrada:** Activo/owner, tiempos declarados, rol/riesgo/unknowns y referencias de categoría.
- **Orden y bifurcación:** W13 solo con intención y evidencia de registro → R20 consulta del expediente autorizado; si ya existe, consultar sin volver a crear.
- **Precondiciones:** privacy.propose, need-to-know y lectura por clase; revisión profesional de obligaciones.
- **Resultado verificable:** Expediente y preparación contextual; notification_sent:false, no notificar, no inferir plazos de otros regímenes.
- **Pruebas de aceptación pendientes:** Fecha/rol desconocido, caso ajeno, consulta auditada, fuente/revisión modificada.

### S17 — Abrir y revisar expediente de incidente
- **Estado:** F/C/HUMAN; design-only, authority:none, no publicación.
- **Entrada:** Activo/owner, señales/hallazgos/evidencias del mismo ámbito, case_key; revisión exacta y decisión humana si transición.
- **Orden y bifurcación:** Si caso ya existe, R17; si no, W14 con case_key y evidencia → R17. W15 únicamente continuación por principal humano autorizado tras evidencia revisada y transición válida; no invocar W16.
- **Precondiciones:** governance.propose/read; require_human governance.review para W15; no false resolution, no contención real.
- **Resultado verificable:** Caso detected/no verificado o estado posterior efectivamente revisado. Cobertura piloto, no respuesta 24x7.
- **Pruebas de aceptación pendientes:** Replay case_key, distinto hash, evidencia ajena, actor agente denegado en W15, transición sin evidencia o contención requerida.

### S18 — Proponer nota técnica de seguimiento
- **Estado:** F; design-only, authority:none, no publicación.
- **Entrada:** Categoría cerrada, texto acotado y referencias de flujo autorizadas; token y policy hash server-only.
- **Orden y bifurcación:** W17 solo con delegación notes.propose y recurso resuelto por servidor; no invocar commit ni aprobación.
- **Precondiciones:** agents.read + checked notes.propose; intersección inicial no incluye notes.propose, SDK no expuesto; requiere binding aprobado.
- **Resultado verificable:** Propuesta local pendiente, external_effect:false, no nota confirmada ni remediación.
- **Pruebas de aceptación pendientes:** Policy stale, flujo no autorizado, cuota, token no consumido al proponer y separación de revisión/commit.

### S19 — Verificar backup o recuperación
- **Estado:** UNMAPPED; design-only, authority:none, no publicación.
- **Entrada:** Intención y referencia de evidencia existente (si disponible).
- **Orden y bifurcación:** No hay paso ejecutable acreditado. Mostrar límites y solicitar referencia a evidencia autorizada de restauración si existe; no sustituir por P08 ni por recovery.backup_lab.
- **Precondiciones:** Falta binding real de backup cliente; no exportar lab.
- **Resultado verificable:** Explicación de bloqueo; nunca estado restaurado/verificado sin prueba.
- **Pruebas de aceptación pendientes:** No dispatch ante ausencia de binding; no presentar snapshot íntegro como restauración probada.

 
## 6. Reconciliación de los cinco microSOPs existentes
| ID nativo en campaign/procedural-convergence | Evidencia actual | Destino de diseño, sin cambio del catálogo original |
|---|---|---|
| 21.01 Revisar acceso | assets.read, partial | S01 R01 (consulta de activo), y S05 si realmente se solicita alcance. No confundir ficha de activo con auditoría de permisos. |
| 21.02 Verificar permisos | assets.read, partial | S05 P02/R23 y R10 humano; no declarar que assets.read verifica política. |
| 21.03 Auditar autorizado | findings.read, partial | S01 R02 o S03 consulta de resultados existentes; S07 es intención distinta de iniciar auditoría, bloqueada. |
| 21.04 Verificar backup | capability:null, unmapped | S19 sin ejecución. Snapshot/backup lab no es recuperación real. |
| 21.05 Gestionar incidente | jobs.read, partial | S01 R03 consulta de trabajos; S17 apertura/revisión de expediente futura. No confundir job con incidente/contención. |
El catálogo paralelo declara effect:false en sus cinco entradas. Para las que invocaran R01/R02/R03, ese valor es insuficiente como efecto de runtime: la lectura consume delegación. Se conserva fuente sin tocarla y se entrega esta discrepancia a MT08/A08. No importar ese campo como CapabilityContract.sideEffects ni aprobar procedimientos desde guard de presentación. No fusionar ramas paralelas.
 
## 7. Subcapacidades internas: composición del hijo que ya existe
| Composición técnica | Ancla de código (MT01–05) | Uso del SOP |
|---|---|---|
| Resolución y verificación de identidad/alcance | Service.validate_authorization, Delegations.checked, Authenticator.authorize | Precondición interna, no tool modelo |
| Lectura delegada | Delegations.use + CyberClient.governedRead + CyberSdkBridge | R01–03, resultado minimizado y consumo único |
| Admisión y ejecución de trabajo | JobStore.submit/claim/heartbeat/fail/complete + Worker.run_once/reconcile | W04/R08; no nueva cola ni ejecución por comando genérico |
| Adapters de análisis estático | StaticScanner.scan, adapters/{gitleaks,osv,semgrep,trivy}.py, offline_database.verify_cache, adapters/common.py | Variantes cerradas de W04; no cuatro SOPs nuevos ni nuevas formas de escaneo |
| Normalización, persistencia, riesgo | findings.normalize.normalize, FindingStore.record, risk.effective | Worker interno; P07 solo sobre datos fijados y contrato propio candidato |
| Custodia y redacción | Vault.put/read, evidence/redaction.py | W18/R12/R13/W06/R11; no exponer original ni crear duplicado de vault |
| Formatos de informe | Reports.create/get/render_html/render_csv | W06/R11; formatos no son nuevas capacidades |
| SBOM | sbom.purl/build/diff, sbom_validation.validate/import_observed | P03–06; no portar algoritmos a TypeScript |
| Eventos y recibos | Outbox.poll/ack, CyberEventRelay, cognitiveSecurityProjector | Infraestructura, no paso SOP libre ni segundo bus |
Las 12 familias de subcapacidades identificadas en MT02 quedan agrupadas en estas composiciones, no se registran como IDs separados. L excluidas W16/W19; ejecutar contención, materializar/retest remediación, aprobar grants/reviews, original/purga de evidencia y aplicar derechos siguen operaciones privilegiadas o lab fuera de exportación general. No amplificar alcance de seguridad.
 
## 8. Matriz de cobertura y dependencias de diseño
| Ref MT05 | Procedimientos que la referencian (no prueba de ejecución) |
|---|---|
| R01 | S01 |
| R02 | S01 |
| R03 | S01 |
| R04 | S02 |
| R05 | S02 |
| R06 | S04 |
| R07 | S04 |
| R08 | S03, S07, S08 |
| R09 | S07 |
| R10 | S05 |
| R11 | S03, S07 |
| R12 | S09, S10 |
| R13 | S09 |
| R14 | S11 |
| R15 | S11 |
| R16 | S03 |
| R17 | S13, S15, S17 |
| R18 | S14 |
| R19 | S14 |
| R20 | S16 |
| R21 | S11 |
| R22 | S04 |
| R23 | S05, S12 |
| R24 | S11 |
| P01 | S07 |
| P02 | S05 |
| P03 | S06 |
| P04 | S06 |
| P05 | S06 |
| P06 | S06 |
| P07 | S04 |
| P08 | S07 |
| W01 | S12 |
| W02 | S12 |
| W03 | S07 |
| W04 | S07 |
| W05 | S08 |
| W06 | S07 |
| W07 | S04 |
| W08 | S13 |
| W09 | S14 |
| W10 | S14 |
| W11 | S14 |
| W12 | S15 |
| W13 | S16 |
| W14 | S17 |
| W15 | S17 |
| W16 | EXCLUIDA LAB |
| W17 | S18 |
| W18 | S10 |
| W19 | EXCLUIDA LAB |
Comprobación JS de preparación: 19 claves S únicas, 18 con referencias, 49 referencias únicas presentes en MT05, 2 exclusiones explícitas (W16, W19), 1 sin binding. Cubre 51/51 como referencia o exclusión. No todos los 49 deben hacerse públicos; muchos pueden quedar precondiciones/servicios internos o vías humanas. S01 es la primera vertical, no se publica hasta C7/C8. Esta matriz expresa necesidades y variantes, no grafo de instalación definitivo. MT07 deberá separar dependencias duras (contrato, permiso, servicio, evidencia) de dependencias de datos opcionales y de selección editorial; evitar que R01 requiera activar W01 si ya hay activo, W04 requiera W03 si snapshot válido existe, o lectura histórica requiera iniciar un job. No exigir ejecutar los SOPs en orden S01–S19.
 
## 9. Certificación propuesta, sin pruebas ejecutadas
- Padre tests/viva-sop-fence.test.ts: "SOP fence detects withdrawal and revision change before another step" y "pattern execution requires exact active procedure and dependency evidence". Extender caso C1 dos empresas para tres lecturas: una empresa publicada, otra denegada; cambios de bundle/contrato/actor a mitad, step obligatorio sin recibo, grant no reutilizable. Probar compiler rejection de ID fuera de enum actual antes de habilitar C7.
- Hijo tests/integration/test_cyber_vertical_slices.py: test_authorized_snapshot_job_finding_report, test_review_requires_independent_human_and_evidence, test_verify_fixed_without_retest_is_rejected. Son slices sintéticas existentes, no prueba de SOP empresarial. tests/integration/test_reviews_reports.py incluye test_partial_and_empty_reports_never_become_green y test_report_immutable_repeat_scoped_encrypted_and_not_certified; preservar esas semánticas. 
- No crear workflow paralelo; MT09 deberá ejecutar validación real C8, cliente de prueba, pruebas de contratos y efectos por SHA, con gates cerrados, sin scan cliente. Prueba de composición adicional solo donde C7 del padre lo permita y el responsable lo acepte. No cambiar estados de release.
 
## 10. Handoff MT07 y bitácora
MT07 ordenará activación: dependencias de código, artefactos, identidad, política, publicación, scope de recurso, efecto, evidencia y pruebas; considerar alternativas y estados bloqueados, no orden total artificial. Usar S01 como caso mínimo, no multiplicar SOPs que consumen los mismos tres grants. B1–B7 MT03 y ajustes MT05 se mantienen; precisión adicional namespace capability-registry y efecto:false editorial de 21.xx no es contrato. No se modifica la rama procedural-convergence ni los documentos previos. Elección editorial de 19 procedimientos y cobertura 49/51, dos excluidas; no IDs de runtime, no JSON compilable, no publicación, no código ni pruebas oficiales. Solo se comprobó cobertura y unicidad de referencias por script JS de preparación. Rollback: revertir solo este commit documental. 
