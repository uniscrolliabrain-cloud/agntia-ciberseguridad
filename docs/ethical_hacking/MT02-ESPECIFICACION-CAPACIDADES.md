> **ACTUALIZACIÓN 2026-12-28 — CYBER-C8 ejecutado parcialmente.** 10 capacidades C8 sobre motores existentes, pruebas y artefacto alpha.5 en [CYBER-C8-EJECUCION-2026-12-28.md](CYBER-C8-EJECUCION-2026-12-28.md). Capacidades sin contrato C8 permanecen BLOCKED. Nada se declara terminado.
>
> **ACTUALIZACIÓN 2026-12-28 — campaña Freebuff.** 22 capacidades y métodos SDK en alpha.6; detalle y pendientes en [FREEBUFF-AVANCE-2026-12-28.md](FREEBUFF-AVANCE-2026-12-28.md). Sin tests/CI ejecutados.

# MT02 — Especificación implementable del hijo
Estado: diseño, no código ni pruebas ejecutadas. IDs siguientes candidatos, reconciliar con registro antes de añadir.
## Contrato común
Input cerrado y versionado; assetRef/snapshotRef seleccionados por host, expectedRevision, idempotencyKey, correlationId, límites. Identidad/grant/approval derivados por servidor. Output tipado: status, jobRef, receiptRef, evidenceRefs, coverage, warnings, revision; nunca afirmar garantía de seguridad. Errores denied, stale, invalid, unavailable, timeout, cancelled, unknown, failed. Unknown exige reconciliación, no retry ciego. Persistir claim/receipt y eventos; redacción de secretos; cuotas y cancelación. Usar persistencia existente y migraciones reversibles.
## Backlog ejecutable
| Familia / IDs candidatos | Reutilizar | Entrada y salida | Aceptación |
|---|---|---|---|
| security.assets.read/findings.read/jobs.read | governedRead | recurso host → items mínimos | delegación un uso, tenant, revocación |
| security.configuration.evaluate | evaluateConfiguration | snapshot → controles | determinista, offline, sin efectos |
| security.audit.preview/submit | auditPreview/submitAudit | snapshot/hash/grant/perfil → preflight/job | preview no ejecuta; submit idempotente |
| security.scan.secrets/dependencies/source/container; security.sbom.generate | adapters y sbom | artefacto autorizado → hallazgos/SBOM | fixtures, redacción, versiones fijadas, límites |
| security.assets.register/findings.triage/risk.assess | inventario y normalización | referencia/revisión → registro | aprobación de cambios, historial |
| security.compliance.evaluate/privacy.review/vendor.review | governance/legal.py, privacy_guard.py, store.py | inventario y fuentes → brechas/incertidumbre | no certificación, fuentes fechadas |
| security.fraud.message.evaluate/payment_change.review/domain.review | fraud.py | mensaje aportado → señales | no envío/pago, verificación humana independiente |
| security.incident.open/timeline.read/plan; security.recovery.plan | incidents/recovery | evidencia → expediente/plan | simulacro, no contención automática |
| security.remediation.propose/validate/review/rollback_plan | remediation.py | hallazgo y snapshot → diff privado/pruebas | sin merge/despliegue, integridad, revisión |
| security.lab.scenario.list/run_synthetic/results.read/retest_synthetic | adversarial_lab | escenario predefinido → resultado sintético | sin egress, sin secretos reales, parada |
| security.evidence.read/report.generate/metrics.read | vault/reports/telemetry | expediente → informe/redacción | hashes, acceso mínimo, reproducibilidad |
| security.notes.propose/controls.status.read | notes/policy | recurso → propuesta/controles | verificar efecto y autorización |
## Orden de implementación
1. Inventario y contrato común, tests de paridad. 2. Lecturas y configuración. 3. Jobs defensivos sobre artefactos propios autorizados. 4. Gobernanza, fraude e incidentes. 5. Reparación propuesta y laboratorio sintético. 6. Informes y empaquetado.
## Pruebas obligatorias
Por capacidad: fixture positivo/negativo, input desconocido, identidad/tenant/scope incorrectos, grant vencido/revocado, replay, cancelación, timeout, límites, redacción, evidencia, recuperación y rollback según efecto. Probar ausencia de red no autorizada, credenciales reales en laboratorio, comandos libres y publicación automática. Adaptadores ausentes devuelven unavailable, no resultados simulados. Validar SPF/DKIM/DMARC solo con evidencia; deepfake solo señales e incertidumbre. No implementar explotación externa autónoma ni ampliar a objetivos reales.
## Release
Manifest y executors en paridad; schemas cerrados, versión y digest, provenance, consumidor aislado, lock reproducible, compatibilidad y changelog. Registrar comandos reales y resultados; no inventar PASS.
