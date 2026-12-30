# MT01 — Inventario inicial y reconciliación
Estado: PARCIAL, gate NOT_RUN. Índice de búsqueda hijo 4043e79235f8eddb39b087a2989117c8a38cf11b; padre inspeccionado en sesión anterior. No equivale a fijar HEAD actual ni recorrer árbol completo.
## Hallazgos nuevos
typescript/src/client.ts contiene policy(), report(), auditPreview(), submitAudit(), governedRead(). Preview exige static_read, coste cero y respuesta sin scan ni reserva; no confundir con auditoría ejecutada. submitAudit declara snapshot/hash, grant/revisión, herramienta, intentos, coste, perfil e idempotencia. No se verificó backend ni ejecución. Reutilizar estos contratos en MT05/12, no inventar otro protocolo.
typescript/src/agent-tools.ts expone tres lecturas cerradas; typescript/src/capability-package.ts factoría C8; typescript/scripts/verify-consumer.mjs exige cuatro capacidades y paridad manifest/executors. docs/dogfooding-01/MT02.md y AG01-ENTREGA.md indican reemplazar composición antigua, no duplicar registro, ratificar configuration.evaluate y distinguir snapshot de inspección real.
agntia_ciberseguridad/install.py y config.py enumeran assets.read/findings.read/jobs.read/notes.propose; notes.propose no aparece entre tres lecturas delegadas. agents/capabilities.py limita delegación a tres lecturas. host_bridge.py restringe a lecturas. governance/store.py distingue privacy.propose y governance.propose, autoriza antes de transacción y calcula hash. No asumir que declaraciones son ejecutores C8. auth.py comprueba rol y principal vigente; agents/context.py mantiene scope verificado.
docs/09-contrato-con-agente.md ya define envelope propuesto con actor verificado, tenant, authorization, asset, capability, correlation, causation, idempotency, revision, dry_run y approval. Reconciliar con contrato real padre.
## Delta
- Tres lecturas: cerrar wiring y pruebas, no reimplementar.
- Configuración offline: ratificar y verificar registro.
- Notes: verificar implementación y efecto, decidir si exponer.
- Preview y submitAudit: reutilizar para auditoría defensiva de artefactos autorizados, comprobar servicio, persistencia, límites y autorización; no activar escaneo externo.
- Policy/report: reutilizar para controles e informes, verificar permisos.
- Governance/privacy: reutilizar store y contratos, no duplicar persistencia.
- Laboratorio: adaptadores existentes no equivalen a capacidades publicadas; mantener sintético y aislado.
## Pendientes de gate
Fijar SHA HEAD ambos repos; inventario completo de rutas y métodos, consumidores, bootstrap API/worker, artefactos y lock; contrastar todos los tests y gates; matriz por ID con estado source/packaged/installed/published/authorized/executed/certified. Ningún test ejecutado, ningún cambio de código, ninguna rama de implementación creada. No iniciar MT02 como cerrado hasta reconciliación completa.
