# MT09 — Certificación parcial del consumidor y evidencia de SDK
Fecha 2026-12-10 UTC. Estado SDK_SYNTHETIC_VERIFIED / C8_CONSUMER_CI_PENDING / HOST_E2E_NOT_VERIFIED / NO_GO producción.
Padre main a3def598a81fa249099e3dd7b7308de00fd20ca3 (público, comprobado); hijo main 5b89e624051d04f7416b4b1b4c8d673ea5bff402; rama campaign/capability-export-c8. MT08 e134b24a580598c1062f8a10cdf957f3199f4e7b. Código de prueba MT09 1ce8fa209eee79fc0a3b21dac711fe2792c8dabe. No cambios en padre, main, SDK publicado, permisos, release o servicios.

## 1. Evidencia local reproducida
Node v22.16.0, entorno temporal /tmp/mt08, sin red ni credenciales cliente. git hash-object candidate.mjs candidate.test.mjs coincide exactamente con los blobs de MT08:
- a5f0e62b15d12bd3ef9e587cb163eec30ec8bcbd
- 5819782923b02b3802b6db86c91d5f82e86c9a39
Comando node --test candidate.test.mjs, exit 0: 12 tests, 12 PASS, 0 FAIL, 0 SKIP, duración 110.8 ms. Son pruebas de frontera con dobles de bridge y validador, no E2E real. No se alteró el código probado.
Limitación local: DNS no resuelve registry.npmjs.org ni github.com; no Zod ni dependencias npm originales instaladas. No se simuló Zod ni se sustituyó el SDK real por uno reimplementado. Se reutilizó CI como entorno de prueba reproducible.

## 2. Evidencia CI del commit exacto MT08 (no del commit posterior)
Se consultaron los resultados de push para e134b24a: 7/7 workflows completados success.
| Workflow | Run | Resultado |
|---|---|---|
| Foundation runtime | [48582978956](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978956) | success |
| Dependency audit | [48582978840](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978840) | success |
| Scoped observability browser | [48582978863](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978863) | success |
| Offline scanner contracts | [48582978860](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978860) | success |
| Synthetic release artifacts | [48582978697](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978697) | success |
| Documentation foundation | [48582978803](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978803) | success |
| Private observability contracts | [48582979188](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582979188) | success |

Foundation runtime: logs reales de [Python 3.12 job 149281532869](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978956/job/149281532869) y [Python 3.11 job 149281533368](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48582978956/job/149281533368). Node 24 según workflow. Ambos:
- npm ci --ignore-scripts --no-audit --no-fund, npm audit --omit=dev, npm test (incluye tsc build): success. 12 pruebas SDK, 10 PASS, 0 FAIL, 2 SKIP por entorno. No sumar repetición de mismos casos por versión como pruebas distintas.
- python -m pip install -e '.[dev]', python -m unittest discover -s tests -v: Ran 282 tests, OK (skipped=8), 274 PASS, 0 FAIL por versión. Los 8 omitidos son integración Docker/escáneres no solicitada en esa suite. El workflow Offline scanner contracts separado tiene step "Real sandbox and scanner contracts, synthetic fixtures only" success (sin afirmar recuento individual).
- test_node_creates_manifest_uses_and_revokes_human_delegation (contracts.test_agent_sdk_live.AgentSdkLiveTests): ok en logs 3.12; rechazos delegation_inactive y forbidden observados. Prueba real SDK↔API sintética, no padre ni cliente.
- npm run provenance:check success, content_digest idéntico: 07220f6695abef22f2823494e065820dc48ed606c89399c7e0a433268bbffe7a.
- npm run pack:deterministic success, ambas ejecuciones generan @agntia/ciberseguridad 0.1.0-alpha.3, 9272 bytes, SHA256 09c94d52a5fa813cb93fc92e3864317abcab5332edc3c5c2f2b8ec98763dbcf7. El caso "deterministic pack yields the same sha256 across runs" también PASS en ambos logs.
- python scripts/install_manifest.py build + python scripts/verify_artifact.py: ok:true, manifest/artifact_present/artifact_size/digest/entries/provenance/coverage/identity todos true, failures:[], mismo SHA. El manifest CI solo incluye findings.read, no es un manifiesto C8 ni demuestra habilitación de los tres IDs.
- Export schemas y git diff --exit-code, check_distribution, evaluate_agent_gateway, measure_agent_stop: success por pasos.
- Synthetic release artifacts: package Windows y Ubuntu, verify bundle, installed schema check, verify_lab, release container en Ubuntu y attest-build-provenance: success por pasos. Artefactos observados por API (no descargados/inspeccionados binariamente en este turno): synthetic-release-Linux-py312 16422871947; synthetic-release-Windows-py312 16421314117; synthetic-manifest-attestation-verification 16422832312; synthetic-runtime-image-provenance 16422593823. Los hashes ZIP no se confunden con hash npm. Attestation de procedencia no es aceptación de producto.
- Dependency audit y observability: success; no se atribuyen garantías ni recuentos sin logs individuales.

## 3. Nuevo consumidor C8 de prueba (código real publicado)
Commit 1ce8fa209eee79fc0a3b21dac711fe2792c8dabe:
- integration/capability-export-c8/consumer.test.mjs (blob 92549462a1afa47a7960a83a0f563c1d6f093cf9): 7 casos por versión SDK. Importa validateCapabilityPackage real del padre y CyberSdkBridge/createScopedCyberClient originales. Manifiesto sintético explícito: no aprobación/permissions reales, requiresApproval:true solo fixture; no se exporta ni registra. Prueba tres IDs, shape inválido, mismo actor tenant B denegado, grant incorrecto, tenant de resultado, estado inválido, revocación después de dispatch, input/abort antes, pérdida de respuesta y aborto después. Usa fake fetch y callbacks de autoridad sintéticos; no tráfico a clientes, no prueba PDP ni claim durable.
- integration/capability-export-c8/verify-consumer.sh (blob b06501d8b9f4474c97aca5026f096366156795ba): verifica SHA padre y ausencia de modificaciones rastreadas; extrae originales con git show a scratch temporal (no copia contratos al repo). Instala en dos consumidores aislados Zod 4.6.5 (resolución observada pnpm-lock.yaml del padre) y tarball alpha.2 de vendor padre / alpha.3 recién construido en CI. Comprueba versión instalada y muestra SHA256 de cada artefacto. Usa Node 24 strip-types, cleanup trap. No emplea credenciales cliente, no despliegues. El lock de dependencias transitivas del consumidor temporal no equivale al lock completo del padre; esta es comparación puntual con SDK original, no certificación monorepo.
- .github/workflows/runtime.yml (blob 3bbe408856a3014f0c3c8c0e93479df078ba718e): se amplió workflow existente, no uno paralelo. Dos steps al final, solo push a campaign/capability-export-c8, Python 3.12: checkout sparse del padre público a SHA exacta, persist-credentials:false; ejecutar verify-consumer.sh. Permisos contents:read existentes. Sin secretos, no cambios de comportamiento de otras ramas si no se fusiona.
- Run [48589283022](https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/48589283022) del commit nuevo: consultado in_progress; job 149304366330, step consumidor pending. El resto de workflows también se observaron iniciados. No se atribuye PASS, FAIL, hash alpha.2 ni compatibilidad efectiva antes de leer el resultado. No hay promesa de comprobación asíncrona; siguiente macroturno debe recuperar logs de este run y registrar resultado real. Si falla, localizar causa y corregir solo alcance sintético en rama hijo; no modificar contrato padre para hacer pasar pruebas.

## 4. Estado de certificación por frontera
| Gate | Estado | Evidencia / limitación |
|---|---|---|
| G02 SDK alpha.3 artefacto | PASS sintético | 2 builds coincidentes, provenance y verificador CI; no incluye adaptador candidato |
| G06 adaptador C8 | PARTIAL | 12/12 unit locales y código publicado; falta manifiesto aprobado y artefacto de exportación |
| G07 API/SDK fixture | PASS alcance probado | live SDK↔API tests, foundation, observability y release sintético; no cliente |
| G08 consumidor C8 original | PENDING | run 48589283022 aún no ha ejecutado step final observado |
| Compatibilidad alpha.2/alpha.3 | NOT_VERIFIED | test automatizado publicado; aún no resultado |
| G09–G11 loader/bundle/C1/relé real | NOT_VERIFIED / BLOCKED | A05/A07/A08, resolución de claim, policy y outcome no acreditados; main padre sigue base auditada |
| G12–G16 activación y producción | BLOCKED | aprobación, revisión independiente y release gates pendientes |

Los 49 candidatos y 19 SOPs editoriales MT06 no se certifican por CI del SDK. B1–B7 intactos salvo evidencia parcial B5 (alpha.3 reproducibilidad y transport candidato). C1 de dos empresas real exige loader, publicación y actor/policy del padre, no callbacks sintéticos. Adapter output size no asegura receipt total; outcome_unknown debe conectarse al runner; scope interno del bridge debe estar ligado al recurso del claim antes de dispatch. No exportar candidate.mjs al tarball alpha.3 ni modificar provenance sin decisión de productor y nueva versión.

## 5. Handoff MT10
1. Consultar logs de 48589283022 y verificar ambos SDK, 7 casos por versión y 12 unit, output y SHA exactos. Registrar PASS/PARTIAL/BLOCKED según evidencia, no asumir éxito del workflow.
2. Dejar pasos reproducibles de consumo de C8 sin redefinir schemas; identificar qué falta en A08 para incorporar adaptador, contract effect/policy, identity/claim, output/receipt y correlación.
3. Preparar matriz GO/NO_GO, secuencia de instalación temporal y retirada/rollback, distinguiendo SDK existente de paquete C8 aún no instalable. Si se hace entrega parcial, mantener todas las etiquetas de no producción. No habilitar customer execution ni modificar padre.
4. Si el workflow falla o faltan logs, conservar bloqueo visible; no reintentar efectos ni cambiar gates por cobertura. Documentar decisión sobre el step condicionado de CI antes de eventual merge; rollback de test commit no elimina evidencias ni efectos.
Bitácora: MT09 reprodujo unit de MT08, consultó 7 workflows y logs de 2 jobs reales, verificó artefacto alpha.3 y publicó consumidor temporal con prueba CI condicionada. Decisión de diseño: ejecutar contra originales del padre en CI porque no se pueden instalar dependencias en contenedor local. No se certificó integración C8 final, ni se descargó ZIP de release, ni se compararon binarios localmente. No se tocó código de negocio, main, padre ni estado de producción. Informe documental sobre evidencia por SHA, no nuevos gates.
