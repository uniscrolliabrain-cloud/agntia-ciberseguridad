# AG01 — Adenda de certificación tras MT04
Candidato SDK probado: 748f6a2875d3a2b40faf7addb2df38b4568dcf4d, alpha.4.
Gate de procedencia fijada: 8048885124e021de732cb4b8d11acffe414301cf, CI SDK PASS https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/49534421910.
Corrección residual de prueba Python: ba4bcce4181e8b5fd750002f3f77169c4cb3cec8. No modifica SDK ni lógica productiva. La prueba usa reloj inyectado en fecha vigente del catálogo y comprueba bloqueo tras caducidad; no se amplía vigencia de fuentes jurídicas.
CI posterior al cambio: 7/7 workflows observados PASS. Foundation Runtime https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/49535325017, Python 3.11 y 3.12: 289 pruebas por versión, 281 ejecutadas satisfactoriamente, 8 omitidas, 0 fallos por versión. SDK específico no se dispara por cambio exclusivamente en tests Python; conserva PASS anterior.
Artefacto original y hashes del MT04 sin modificación. El catálogo jurídico sigue caducado en producción y exige revisión competente; no confundir certificación de software con actualización jurídica.
Handoff al orquestador: integrar SHA ba4bcce4181e8b5fd750002f3f77169c4cb3cec8 y documentación posterior; validar ancestry, manifestDigest C8, pin de artefacto exacto, bridge y delegaciones reales en padre. Sin merge ni despliegue. 4/4 MT cerrados.
