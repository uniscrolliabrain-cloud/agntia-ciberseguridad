# Investigación de hacking ético y auditoría cruzada — 2026-12-28

## Procedencia y alcance
Consolidación de los hallazgos de las conversaciones del 28 de diciembre. Auditoría del hijo comunicada por el chat anterior (corte 119901e84cd6119dfad500462add79a734474421); inspección directa posterior de archivos main del padre agente. No es certificación, no se ejecutaron tests ni se verificó despliegue. No modifica código. Los nombres comerciales y macroturnos son propuestas.

## IA abierta y riesgo sistémico
La conversación aborda modelos de pesos abiertos, variantes sin restricciones, abliteration, inferencia privada, dificultad de controlar pesos distribuidos, automatización del fraude, agentes autónomos, asimetría frente a pymes y regulación de tecnologías de doble uso. Se mencionaron DeepSeek y denominaciones comerciales no verificadas, WormGPT y FraudGPT. No asumir que tales etiquetas acreditan capacidades ni legalidad. La posesión de un modelo no equivale automáticamente a delito; importan finalidad, conducta y autorización. Priorizar investigación defensiva, entornos sintéticos y protección de empresas. Referencia documental previamente comunicada: docs/ia-abierta-riesgo-sistemico/ (existencia no reverificada en este turno).

## Marco jurídico y operación
Código Penal español (acceso ilícito, daños, fraude), RGPD, LOPDGDD, AI Act, NIS2, DORA, CRA, ENS. Verificar vigencia y aplicabilidad con asesoramiento jurídico. Autorización escrita previa, titular competente, activos y técnicas permitidos, ventanas, límites de carga, revocación, protección de datos, custodia, operadores y responsabilidades. Traducir alcance contractual a invariantes de ejecución. No realizar pruebas sobre terceros sin autorización. Referencias: docs/puesta-en-marcha-founder-agente/06-OPERACION-LEGAL-Y-CLIENTES.md; docs/operacion-actual/02-MATRIZ-CIERRE-PRODUCCION.md (14 áreas); docs/integration/AGENTE-INSTALL-HANDOFF-2026-12-03.md.

## Inventario del hijo
Tres superficies: agntia_ciberseguridad/ (middleware Python), adversarial_lab/ (laboratorio independiente), typescript/ (SDK).
Rutas del middleware:
- auth.py: identidad y autorización.
- agents/policy.py: caducidad, hashes de código, invalidación, parada, prohibición de efectos externos, aprobación por dos identidades.
- agents/capabilities.py, controls.py, effects.py: capacidades, parada y efectos.
- network_policy.py: política de red.
- evidence/vault.py: custodia.
- governance/privacy_guard.py: privacidad.
- governance/legal.py: evaluación potencial AI Act, RGPD, CRA, NIS2, DORA, ENS; activos, proveedores, responsables, encargados, datos, residencia, conservación, bases jurídicas, fuentes desactualizadas y contradicciones. No certifica cumplimiento.
- governance/incidents.py, fraud.py, remediation.py: incidentes, fraude y reparación.
- adapters/gitleaks.py, osv.py, semgrep.py, trivy.py: secretos, dependencias, análisis estático, contenedores.
- sbom.py, findings/normalize.py, jobs/, telemetry/, billing/, recovery.py, reports.py, install.py, host_bridge.py: inventario, normalización, trabajos, observabilidad, presupuestos, recuperación, informes, instalación e integración.

Laboratorio adversarial: adversarial_lab/src/agntia_adversarial/policy/authorization.py aplica identidad, scope, vigencia, objetivo, capacidad, prohibición de salida externa y huella cuando procede. Principio: The model proposes; this module disposes. Ciclo: engagement/scope/revocación → gemelos sintéticos de APIs/repos/agentes → hipótesis y presupuestos → broker/sandbox/OCI → oráculos/clasificación/retest → evidencia/ledger → informe. README declara cinco misiones versionadas. Adaptadores PyRIT, garak, ZAP, Schemathesis; varios proveedores bloqueados por falta de verificación. No extrapolar a terceros reales.

Fraude: incongruencias remitente/respuesta, dominios/enlaces, dominios visualmente engañosos, cambios de pago, verificación humana por canales registrados, separación de responsabilidades y auditoría. Pendiente SPF/DKIM/DMARC efectivos, reputación externa y deepfakes.
Remediación: vincular hallazgo, autorización, integridad original, diff, candidato privado, revisión, rollback, bloqueo de publicación/despliegue. Limitada a dos reglas sintéticas según auditoría anterior.
Estado histórico docs/release/status.json: 2/42 fases, 80/294 tareas, 196 tests middleware y 115 laboratorio históricos; producción no habilitada, revisión independiente y aceptación pendientes, demo sintética. No confundir recuentos con cobertura ni estado actual.

## Evidencia directa en padre agente
Repositorio https://github.com/uniscrolliabrain-cloud/agente/tree/main.
package.json declara @agntia/ciberseguridad file:vendor/dogfooding-02/agntia-ciberseguridad-0.1.0-alpha.4.tgz.
apps/server/src/engine/capabilities/cyber-package.ts (blob e04ba40bd68a60baf111378d2068108705b2b2c8): factoría local alpha.2, input cerrado, identidad resuelta por runtime, correspondencia actor/tenant, idempotencyKey, cancelación, aprobación, delegación de un uso, no retry, verificación obligatoria de artefacto.
apps/server/src/engine/capabilities/final-child-packages.ts: factoría nativa alpha.4 importada desde @agntia/ciberseguridad/capability-package; exige owner para lecturas, identidad fresca, coincidencia actor/tenant, cancelación, puerto cyber confiable; verifyVendoredRelease e installCapabilityPackages. Sin puerto rechaza antes del despacho. Coexisten composición anterior y final; comprobar consumidores/bootstrap y evitar duplicación.
apps/server/src/engine/security-v2/capabilities.ts: security.assets.read, security.findings.read, security.jobs.read v2.0.0, at-most-once, no retry, delegación consumible. Input cerrado. security.configuration.evaluate v1.0.0 existe en hijo alpha.4 según documentación DOGFOODING, evaluación offline de snapshot suministrado, cinco controles, sin garantía; ratificación/activación efectiva padre pendiente de verificar.
apps/server/src/engine/security-v2/sdk-adapter.ts: CyberSdkBridge valida identidad, autorización vigente antes/después, grant congelado, tenant/actor/agent/policyRevision, recurso, expiración y token; no reintentar POST de delegación; máximo 1000 resultados, estados tipados, minimización, rechazo duplicados, tenant y recurso, coverage not_reported y securityGuarantee false. Cliente scoped con origen aprobado, credencial server-only y timeout 5000 ms. No proxy arbitrario HTTP/shell.
Otros archivos security-v2: contracts.ts, event-relay.ts, cognition-adapter.ts. Relé de eventos al bus y proyección cognitiva; mapa docs/mapa/codigo/capacidades.md señala consumidores de pruebas, no acredita wiring operativo. tests/cognition-v2-cyber-bridge.test.ts localizado.
Documentación histórica padre: docs/legacy/docs/campaigns/sops-empresa/INVENTARIO.md registra lecturas no instaladas en aquel corte y CYBER_TRUSTED_HOST_PORTS_REQUIRED; docs/legacy/docs/operaciones/2026-12-15/DOGFOODING-02/recepcion/AG01/MT02.md registra alpha.4, artifact ID 16912141912, SHA256 histórico 2a86ae8bfc9accbdd475f2347ece94aa0147c1355b965c25a4177591e965eb52, manifestDigest pendiente entonces; no prueba de ejecución real. docs/legacy/docs/plano/audits/15.md: lifecycle, reconciliación y vínculo grant/receipt pendientes de contraste. No asumir vigencia de diagnósticos históricos.

## Convergencia y servicios
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Alfonso/LAIA/Pedro → SOPs → C8/CyberSdkBridge → middleware → evidencias/eventos/memoria. No crear segundo kernel ni duplicar integración. Separar instalado declarativamente, registrado, publicado, autorizado, ejecutado y certificado.
Propuestas: Agntia Cyber Defense (auditoría, prevención, fraude, incidentes, reparación supervisada); Agntia Adversarial Lab (investigación aislada, gemelos, resiliencia); Agntia Cyber Compliance (inventarios, gobernanza, preparación normativa). Servicios potenciales: auditoría software/dependencias/secretos/agentes, preparación normativa, fraude parcial, incidentes, remediación sintética, pentesting autorizado aún no acreditado en vivo, SOC parcial, deepfakes pendiente, sector público sujeto a requisitos. Servicio previo a transformación y financiación: madurez, riesgos IA, formación, activos, plan de transformación, documentación y mantenimiento; no prometer subvenciones ni certificaciones.

## Plan de continuidad
MT01 arqueología y reconciliación código/docs/tests/gates; MT02 legislación y autorización contractual; MT03 taxonomía amenazas de agentes; MT04 auditoría kernel; MT05 aislamiento laboratorio; MT06 seguridad de modelos/agentes; MT07 antifraude/deepfakes; MT08 remediación defensiva; MT09 integración C8 con padre actual; MT10 diseño comercial; MT11 piloto autorizado sobre infraestructura propia; MT12 certificación y preparación clientes.
Prioridad inmediata: inventario cruzado hijo/padre, comprobar bootstrap API/worker, pins y artefactos, autorización/revocación/cancelación, receipts, relé/memoria, recorrido desde chat y pruebas negativas. Después piloto defensivo, informes y servicio pyme. No añadir herramientas ni departamentos por duplicación.
