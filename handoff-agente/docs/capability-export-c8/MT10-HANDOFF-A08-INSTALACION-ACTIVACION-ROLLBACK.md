# MT10 — Handoff de instalación, activación y rollback para A08
Fecha 2026-12-10 UTC. Estado CAMPAIGN_HANDOFF_DELIVERED / SOURCE_CANDIDATE / SDK_SYNTHETIC_VERIFIED / C8_SYNTHETIC_CONSUMER_VERIFIED / NO_GO producción.
**Destinatario:** supervisor del repo padre `uniscrolliabrain-cloud/agente`, responsable A08 de instalación de capacidades. **Alcance de este handoff:** entrega del hijo, no orden de merge, instalación, despliegue ni activación.
Padre main comprobado: `a3def598a81fa249099e3dd7b7308de00fd20ca3`. Hijo main comprobado: `5b89e624051d04f7416b4b1b4c8d673ea5bff402`. Rama de entrega: `campaign/capability-export-c8`, último commit de código de prueba: `688794edd2e16aaaca62a72d75dd9c9e44f80554`. No modificar las ramas de otros agentes. Actualizar los pins y revalidar diferencias cuando el productor integre.

## 1. Resumen ejecutivo y decisión de alcance
- Inventario: 51 operaciones y 12 familias de subcapacidades; 49 referencias candidatas a evaluación, 2 exclusiones lab. 19 diseños de procedimientos, 18 con referencias, 1 sin binding (backup). Ninguno de los 19 SOPs está publicado/activado por esta campaña.
- Primera vertical exclusiva: security.assets.read, security.findings.read, security.jobs.read. Son los tres IDs exactos ya observados en el padre, versión de descriptor 2.0.0, child assets.read/findings.read/jobs.read. Consumen delegación de un uso. No son lecturas puras de efectos. No ampliar a notes.propose, otros SDK endpoints, escáneres, MCP genérico ni lab.
- Software entregado: integration/capability-export-c8/candidate.mjs, factoría C8 source-only y claimFetch; candidate.test.mjs; consumer.test.mjs y verify-consumer.sh; dos pasos de CI condicionados a push de esta rama. No hay un manifiesto de producción aprobado, no hay export npm C8 ni loader funcional en hijo. El artefacto existente del SDK alpha.3 sí tiene verificación sintética. A08 es dueño de registro/activación y debe decidir la integración mínima. No instalar el candidato como si fuera paquete terminado.
- Autoridad: Slow propone → Kernel/PDP/AuthorityPort valida → Runtime/runner ejecuta → Fast comunica. Padre es dueño de tenant empresarial, roles, actores humanos/LLM, propuesta, approval, bundle, SOP, claim y recibo. Hijo mantiene identidad/scope técnicos, no repite organización empresarial. No entrenar Pedro desde este repo. Nunca usar un LLM, un token del navegador, una ruta HTTP libre o una credencial humana prestada como atajo.

## 2. Índice de entregables por macroturno
| MT | Archivo en docs/capability-export-c8/ | Commit |
|---|---|---|
| 01 | MT01-AUDITORIA-BASE.md | c3e64003 |
| 02 | MT02-INVENTARIO-CAPACIDADES.md | a7b3601c |
| 03 | MT03-CORRESPONDENCIA-CONTRACTUAL.md | a68a022b |
| 04 | MT04-ONTOLOGIA-TAXONOMIA-LEXICO.md | b88f0b22 |
| 05 | MT05-CONTRATOS-IO-EFECTOS.md | 21742141 |
| 06 | MT06-COMPOSICION-CAPACIDADES-SOPS.md | c7837741 |
| 07 | MT07-GRAFO-ACTIVACION-INSTALACION.md | 09cd6259 |
| 08 | MT08-ADAPTADOR-C8.md | e134b24a |
| 09 | MT09-CERTIFICACION-CONSUMIDOR.md | d1d8f2f9 |
| 10 | Este informe | commit de cierre |
Código candidato: e134b24a; consumidor y CI: 1ce8fa20; corrección de harness: 688794ed. El MT10 completa el traspaso de campaña, no el cierre de todos los gates. MT05 corrige precisiones MT02; MT06 corrige namespace de binding MT04; MT07 separa prevalidación de post-publicación.

## 3. Evidencia y corrección de certificación
### 3.1 Base acreditada
MT08 e134b24a: 7/7 workflows success. [Foundation runtime 48582978956](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978956): logs de 3.11 y 3.12, 282 casos Python por entorno, 274 pass/8 skip/0 fail; SDK npm test 12 casos, 10 pass/2 skip/0 fail por entorno. Live SDK↔API de delegación y revocación en suite Python ok. Dos builds del tarball alpha.3 coincidentes, 9272 bytes, SHA256 `09c94d52a5fa813cb93fc92e3864317abcab5332edc3c5c2f2b8ec98763dbcf7`; content_digest de provenance `07220f6695abef22f2823494e065820dc48ed606c89399c7e0a433268bbffe7a`. Verificador de install manifest ok:true y todos sus checks true en ambos jobs; manifest CI limitado a findings.read. [Release sintético](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978697) anterior success. 12/12 unit de candidato también repetidos en CI del MT09, no solo locales.
### 3.2 Resultado real pendiente del MT09 recuperado
Commit 1ce8fa209eee79fc0a3b21dac711fe2792c8dabe: [Foundation runtime 48589283022](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48589283022), job 149304366330 3.12: todas las etapas base y checkout SHA padre pasaron; candidate.test.mjs 12/12; tarball vendor alpha.2 extraído e instalado, SHA256 `72067a451731e384542dbd153843da687605b26d1a823c3826663e15bcab895b`, SDK_VERSION=0.1.0-alpha.2. El consumidor C8 se detuvo al importar sdk-adapter.ts, Node v24.22.3: ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX, "TypeScript parameter property is not supported in strip-only mode", constructor con private readonly. No llegó a ejecutar siete casos; alpha.3 no se ensayó en esa ejecución. No es prueba de incompatibilidad funcional de SDK ni de C8. 3.11 cancelado por estrategia matrix tras error 3.12. Cinco workflows success y dos failure.
**Corrección real en MT10:** 688794edd2e16aaaca62a72d75dd9c9e44f80554, solo verify-consumer.sh. Cambiar a node --experimental-transform-types --test para soportar parameter properties del código original; acumular status para ejecutar ambas variantes si falla uno de los tests y devolver exit no cero al final. No modificar código del padre, no suprimir casos ni convertir failure en success. Nueva ejecución [48593942560](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48593942560), job 149321189769 3.12, inicialmente in_progress; **resultado final confirmado success** (véase §3.4).
### 3.3 Incidencia separada
[Release 48589282856](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48589282856): Ubuntu success, Windows job 149304366792 failure en verify_lab.ps1: Docker NOT VERIFIED: daemon/socket unavailable, exit 1. Smoke instalado, checks documentales y SBOM pasaron antes; attest quedó skipped. Causa observada de esa ejecución es disponibilidad de entorno Windows; no afirmar regresión funcional ni atribuir causa raíz más allá del log. Mantener gate fail-closed. No relajar Docker ni desactivar verificación. Si responsable de release reintenta, conservar logs y decisión. Esta incidencia impide declarar la última suite integral verde.

### 3.4 Retest final confirmado (supersede PENDING de MT09)
[Foundation runtime 48593942560, job Python 3.12 149321189769](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48593942560/job/149321189769), SHA de código 688794edd2e16aaaca62a72d75dd9c9e44f80554. Job Python 3.11 también success; step C8 omitido intencionalmente en 3.11. Logs de 3.12: 12/12 unit de candidato, 7/7 pruebas con SDK alpha.2, 7/7 con alpha.3, 0 fallos/0 skip en estas tres suites: 26 ejecuciones PASS, 19 casos únicos (7 repetidos en dos versiones). Tarball alpha.2 SHA256 72067a451731e384542dbd153843da687605b26d1a823c3826663e15bcab895b; alpha.3 SHA256 09c94d52a5fa813cb93fc92e3864317abcab5332edc3c5c2f2b8ec98763dbcf7. Se importaron C8 Zod real, CyberSdkBridge y createScopedCyberClient originales del SHA padre fijado, con SDKs instalados en consumidores separados. Los siete casos cubrieron los tres IDs, malformed contracts, tenant B denegado, grant incorrecto, tenant/estado inválido y revocación, input/preabort, pérdida de respuesta/postabort. Transporte y callbacks de autoridad siguen sintéticos; no acreditan runtime/claim durable/PDP/bundle real ni efectos en clientes. G08 PASS sintético; B5 compatibilidad de las operaciones ensayadas PASS parcial, empaquetado C8 final pendiente. Otros cinco workflows de este SHA observados success; release separado 48593942528: package (ubuntu-24.04): completed/success; package (windows-latest): completed/success; attest: completed/success. No declarar 7/7 de este SHA salvo confirmación completa. Incidencia Windows previa se conserva como evidencia histórica, no se oculta.

## 4. Instrucciones reproducibles (solo staging/sandbox)
Los comandos siguientes son instrucciones para consumidor/revisor, no ejecutados en MT10 salvo CI indicada. Node 24, Python 3.11/3.12, Bash y acceso a dependencias fijadas. No usar secretos reales. Verificar repo, SHA y directorio limpio antes de cualquier build. No ejecutar los comandos sobre checkout de trabajo del supervisor; usar clone temporal.
```bash
git clone --branch campaign/capability-export-c8 https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad.git cyber-staging
cd cyber-staging
git checkout --detach 688794edd2e16aaaca62a72d75dd9c9e44f80554
git rev-parse HEAD
git status --porcelain
python -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[dev]'
npm --prefix typescript ci --ignore-scripts --no-audit --no-fund
npm --prefix typescript test
npm --prefix typescript run provenance:check
npm --prefix typescript run pack:deterministic
a=typescript/.pack/agntia-ciberseguridad-0.1.0-alpha.3.tgz
sha256sum "$a"
# Conservar primera copia en carpeta temporal y comparar segunda construcción.
tmp="$(mktemp -d)"
cp "$a" "$tmp/first.tgz"
npm --prefix typescript run pack:deterministic
cmp "$a" "$tmp/first.tgz"
python scripts/install_manifest.py build --artifact "$a" --host-ref agente@ci --tenant ci-synthetic --capability assets.read --capability findings.read --capability jobs.read --out "$tmp/install-manifest.json"
python scripts/verify_artifact.py --artifact "$a" --manifest "$tmp/install-manifest.json"
python -m unittest discover -s tests -v
node --test integration/capability-export-c8/candidate.test.mjs
# Padre público: solo lectura y checkout exacto, sin push.
git clone --filter=blob:none --no-checkout https://github.com/uniscrolliabrain-cloud/agente.git "$tmp/agente"
git -C "$tmp/agente" checkout --detach a3def598a81fa249099e3dd7b7308de00fd20ca3
bash integration/capability-export-c8/verify-consumer.sh "$tmp/agente"
```
La verificación de tres nombres nativos en install_manifest es ampliación de prueba propuesta, no evidencia anterior de CI. Cotejar digest alpha.3 esperado, provenance, source SHA del build y byte hash; si cualquiera cambia, parar y revisar versión/procedencia. El script instala cada tarball en scratch independiente y usa Zod 4.6.5 original de lock padre, callbacks sintéticos. No acredita lock transitivo completo del monorepo. No ejecutar con host/tenant real. El tarball alpha.3 contiene SDK, no candidate.mjs. No cambiar vendor del padre ni export de SDK por este comando. Mantener los artefactos de evidencia bajo política autorizada; borrar solo scratch propio después de guardar evidencia no sensible. No publicar outputs crudos ni credenciales.

## 5. Integración mínima solicitada al productor A08 (no implementada aquí)
Leer docs/plano/aspectos/A08-instalacion-capacidades.md, A07 y 04-CONTRATOS-COMPARTIDOS, packages/domain/src/capability-package.ts, capability.ts y operation-proposal.ts; apps/server/src/engine/authority/contract.ts, capabilities/{registry,child-bindings}.ts, execution/{capability-runner,outcome,sop-fence,pattern-catalog,pattern-compiler}.ts y security-v2/{capabilities,contracts,sdk-adapter,event-relay,cognition-adapter}.ts. C1 arnés tests/capacidades/harness.ts, C7 y C8 del productor, no copia.
1. **Prevalidar paquete:** lista cerrada en config padre; selection SHA/version y packageName, artefacto verificado, original validateCapabilityPackage, digest de cada contrato. No confundir byte SHA, content_digest, sourceCommit, package version, descriptor version, contract digest y publication digest. compileChildSelection/reconcileChildBindings son read-only y retornan authority:none/installable:false; este último exige bundle publicado, por lo que la comprobación de paquete previa al registro y reconciliación fresca posterior a publicación son fases distintas.
2. **Resolver contrato:** IDs exactos y version 2.0.0 existentes; inputs:{}; idempotency at-most-once, retryable=false, compensatable=false. MT03 propone sideEffect {kind:"external_write",target:"delegation.consume",reversible:false}; resolver con productor requiresApproval, permissions, risk, actionType y schema de output. actionType cambia rama PDP, no añadir por léxico únicamente. No registrar hasta que contrato autorizado, digest y ejecutor sean únicos. No usar permisos vacíos del fixture.
3. **Componer por claim:** candidate.mjs exporta createCandidatePackage({manifest,validateCapabilityPackage,resolveInvocation}) y claimFetch(signal,transport). El primero requiere dependencia host confiable que resuelve por tenantId/actorId/idempotencyKey/capabilityId y claim vigente, retorna {identity:{tenantId,actorId,agentId,policyRevision},resourceId,bridge}. C8 ctx carece de agentId/recurso/policyRevision. No inferir agentId=actorId. Resolver exclusivamente server-side con autoridad fresh, sin emitir/consumir durante resolución; ligar la propia autorización de CyberSdkBridge a recurso y claim antes de dispatch, no confiar solo en verificación posterior de output. Si no se acredita, detener B2/B7.
4. **Transporte y resultado:** utilizar createScopedCyberClient con approvedOrigins cerrados y credencial de servicio por scope, fetch:claimFetch(ctx.signal). No token de usuario ni destino del modelo. El SDK crea timeout y correlación; claimFetch combina señales, no limita espera de callback credential() no cooperativa. C8 carece de outcome discriminado; A08 debe conservar accepted/confirmed/unknown mediante outcome.ts y claim runner, sin envolver indiscriminadamente como confirmed. El candidato devuelve {output} sin fabricar externalRef/receipt y arroja code outcome_unknown tras fallo de bridge; integración de error y correlación es pendiente. Cada invocación usa grant independiente y no reemite en replay. Output máximo 100 items y 65536 bytes, pero comprobar presupuesto de recibo completo. No copiar datos raw/flows/tokens a cognición.
5. **Registro, activación y relé:** A08 registra en runner existente, evita colisión de bridge previo y nueva vía C8; migración PS4 y relé existing por tenant, persist before ACK, hash/orden/dedupe, ACK pendiente, proyección privada. Publicar bundle sintético A con tres IDs y B sin ellos para C1; revalidar bindings/digests postpublicación. No activar empresa real por pruebas. No crear otro bus, runtime, catálogo o cola.
6. **SOP/semántica:** A07 debe proporcionar C7 y ruta gobernada. S01 de MT06 R01→R02→R03 mismo asset, grants y receipts independientes. No meter IDs en enum legacy ad hoc; no usar computer_command/llm_generate/code_await como bypass. PatternCatalog resuelve namespace capability-registry, confirmar bindings con productor; PatternCompiler fija versiones y digests, draft inactive; aprobación de publicación/activación separada y fence en cada paso. No registrar S01 si no executable. Los otros 18 diseños no se cargan.
7. **Promoción del artefacto:** decidir mecanismo de incorporación de candidate.mjs y manifiesto por productor, siguiendo C8. Si se introduce export nuevo en SDK, nueva versión y lock/provenance reproducible (no reescribir alpha.3 publicado); verificar tipos, API y 2 builds. Reutilizar integration/agente-module/index.mjs de rama paralela solo tras revisión: prepareModule describe y hashea artefactos, no instala ni prueba origen. Su manifest 4 nombres no autoriza notes.propose. No cherry-pick ramas enteras.
   
## 6. Checklist de aceptación y bloqueos (orden de entrega)
| Bloqueo | Propietario | Criterio observable | Estado |
|---|---|---|---|
| B1 C7 | A07 | SOP resuelve capabilityId real y runner gobernado, tests | NOT_VERIFIED |
| B2 contexto | A08/A05 | claim-scoped resolver, revocación y recurso predispatch, identidad no fabricada | BLOCKED |
| B3 outcome | A08 | receipt ligado a claim, accepted/unknown, budget, replay y no duplicación | BLOCKED |
| B4 efecto y permisos | A08/owner | contrato estructurado aprobado, PDP/approval ligados a input, at-most-once | BLOCKED |
| B5 SDK | MT09/A08 | alpha.3 reproducible PASS; comparación alpha.2/alpha.3 PASS sintético tras fix de harness; export/version final pendiente | PARTIAL |
| B6 loader/activación | A08/C1 | paquete único, una empresa activa y otra denegada con receipt, relé durable | NOT_VERIFIED |
| B7 humano/Slow | A05/A08 | identidad y autorización de proponente/ejecutor correctamente vinculadas | BLOCKED |
| Release cliente | owner/revisor | CP01–13 aplicables, revisión independiente, aceptación y ReleaseGates reales | NO_GO |
Pruebas que A08 debe aportar: C1 (pnpm test:capacidades, harness original) y tests del productor; casos negativos cross-tenant/actor/grant, stale digest, revocación pre/post, mismo claim concurrente, timeout después de consumo, cancelación, no ACK antes de commit, replay, retiro de bundle, proyección privada. Todos los casos deben identificar SHA/entorno/comando/exit/ruta de evidencia/estado y responsable. No afirmar que los siete casos sintéticos por SDK prueben PDP, durable claim o el relé real. Si no se resuelve B2/B3/B4/B7, el candidato sigue no instalable.
   
## 7. Rollback y parada
- Antes de activar, conservar pin anterior, artifact hash, lock, selección/bundle revision y publicación, contrato/ejecutor, SOP versions y estado del relé. Verificar retiro con mecanismo existente. No inventar comandos de loader/activación: todavía no acreditado.
- Si mismatch de hash/versión/esquema: no cargar; descartar candidato de staging, preservar evidencia, volver a artefacto previo verificado. Si se cambió una versión, revalidar dependencias/digests y no sobrescribir release.
- Si falla PDP/contexto/revocación: deny y parar nuevo dispatch; no degradar roles, no conceder credencial alternativa. Retiro por publicación de bundle autorizada nueva y desactivar SOP dependiente; conservar históricos y claims. Nunca editar DB, resetear cursores o borrar recibos.
- Si efecto incierto: reconciliar con mecanismo del runner/child antes de admitir operación nueva. No reenviar la misma delegación ni emitir otra automáticamente. Cancelación no equivale a compensación; retirar capacidad no revierte efecto ya consumado.
- Si relé falla: no ACK antes de persistencia, mantener inbox/cursor y ACK pendiente. Verificar recuperación y dedupe. 
- Rollback de campaña hijo: sin instalaciones ni efectos productivos de esta campaña. Revertir commits de prueba o código en rama solo con revisión; revertir 688794ed solo volvería a harness incorrecto, no es solución de CI. Los dos steps añadidos a runtime.yml están condicionados a rama; revisar antes de merge, remover o trasladar según dueño. No borrar informes. No se ha practicado rollback del loader real porque no existe evidencia de integración.
   
## 8. Decisión final y siguientes acciones del supervisor
GO limitado a revisión del candidato y pruebas sintéticas sobre el SDK ya verificado. NO_GO para instalación/activación C8 real o cliente. 10 macroturnos entregados, no 100% de implementación/certificación. G02 PASS sintético, G06 PARTIAL, G07 PASS acotado, G08 PASS sintético, G09–G16 NOT_VERIFIED/BLOCKED. No cambiar docs/release/status.json ni ReleaseGates; 2/42 fases PASS, 80/294 tareas PASS en base auditada, independent_review y owner_acceptance PENDING, production_enabled:false.
Confirmada nueva CI Foundation 48593942560 y comparación SDK; revisar resultado final del workflow release separado. Resolver B1–B7 con productores existentes; A08 PS2/3/4/5 sin duplicar, C1, evidencia y decisión owner. Solo entonces considerar una release C8 y primera activación sintética. Las oleadas posteriores MT07 se evalúan individualmente; no son obligación de activar 49 capacidades. Enviar al supervisor este enlace y los informes MT03, MT05, MT07, MT09, y solicitar respuesta de productores en su bitácora.
**Bitácora de cierre:** MT10 leyó logs reales, detectó fallo de modo TypeScript y Docker Windows, publicó fix acotado y verificó la nueva ejecución Foundation completa. No modificó /agente, main, SDK publicado, permisos, otras ramas, release ni servicios. Handoff escrito con los límites de evidencia y decisiones editoriales; no se ha enviado automáticamente a otro agente ni se ha concedido GO. 
