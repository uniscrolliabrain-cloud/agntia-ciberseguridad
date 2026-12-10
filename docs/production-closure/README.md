# Production closure — protocolo acumulativo
Fuente de verdad: [ledger.json](ledger.json), inventario MT02 y gates CP-01–14 existentes.
Objetivo: hacer operativas y certificables capacidades actuales, no ampliar catálogo indiscriminadamente.
Cada rama `campaign/production-closure/mtNN` parte del SHA del incremento anterior aceptado.
Releer main y ramas relevantes; integrar solo cambios compatibles y revisados.
No abrir ramas por residual. No tocar /agente, desplegar clientes, cambiar release flags ni fusionar main sin permiso.
Leer AGENTS.md; no exponer datos/secretos, ejecutar activos no autorizados ni saltar controles.
Ciclo: inspeccionar → reproducir rojo → corregir → repetir verde → comprobar regresión → publicar → actualizar ledger.
Si un fallo depende de terceros, registrar BLOCKED, evidencia, owner y próxima acción; continuar trabajo independiente.
No marcar incremento aceptado mientras exista regresión introducida; preservar evidencia negativa.
Informe por MT, máximo 60 líneas: base/commit, cambios, tests/comandos/exit, gates, bloqueos y próximo MT.
Un único ledger actualizado en cada MT. PASS exige evidencia en entorno objetivo; SYNTHETIC_PASS no es prod.
No duplicar C8, procedural, CODE-C04 o module installer; reconciliar contrato antes de incorporar.
## Secuencia
| MT | Entrega |
|---|---|
| 01 | Consolidación diferencial y ledger |
| 02 | Entorno Linux reproducible; preflight y Node22 |
| 03 | Cuatro scanners, fixtures, reglas y feeds |
| 04 | Snapshot, SBOM, normalización, riesgo |
| 05 | Identidad, autorización, tenant y revocación |
| 06 | Worker, concurrencia, cancelación, reconciliación |
| 07 | Secretos, proveedores y custodia |
| 08 | Storage, backup, restore y recuperación |
| 09 | Observabilidad, alerta y simulacros |
| 10 | Exportación C8 acumulativa y handoff a A08 |
| 11 | Gobernanza, privacidad, fraude, incidentes |
| 12 | Supply chain, piloto autorizado y aceptación |
No prometer cierre comercial sin CP01–13 aplicables, revisión independiente y decisión founder.
W16/W19 lab fuera de alcance. CP14 no bloquea piloto mínimo.
`python scripts/check_production_ledger.py` verifica coherencia editorial, no certifica seguridad.
