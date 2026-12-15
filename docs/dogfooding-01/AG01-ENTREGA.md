# AG01 — ENTREGA FINAL MT04
Candidato SDK @agntia/ciberseguridad 0.1.0-alpha.4.
Código empaquetado y probado: 748f6a2875d3a2b40faf7addb2df38b4568dcf4d.
Cierre de procedencia: 69bca18e10971e20a10db3a60a49fb26d80bde4c.
Gate final de procedencia: 8048885124e021de732cb4b8d11acffe414301cf (CI final pendiente de comprobación).
Inventario: ccc3bf4bd59a8be2e8a122c373bb0eff353cc473.
CI focal PASS: https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/49532413297
Artefacto privado: https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad/actions/runs/49532413297/artifacts/16877550273 (caduca 2026-12-29).
Tarball: agntia-ciberseguridad-0.1.0-alpha.4.tgz; 12713 bytes.
SHA256 tarball: 2a86ae8bfc9accbdd475f2347ece94aa0147c1355b965c25a4177591e965eb52.
Content digest: c673e2f2c1d845854400ea2236e4ff1d1499b7dff1c625f57d3fc8f9c7847a29.
ZIP descargado y SHA256 del tarball y 14 archivos comprobados independientemente.
Paridad 243/243, empaquetado reproducible y consumo aislado PASS.
## Capacidades
- security.configuration.evaluate: evaluación offline de snapshot explícito, cinco controles; ID propuesto pendiente de reconciliación padre. No garantiza seguridad ni inspecciona activos reales.
- security.assets.read, security.findings.read, security.jobs.read: IDs existentes; lectura con delegación de un uso, autorización y aprobación conservadas.
## AG11
Instalar tarball exacto; verificar bytes y provenance. Importar createCyberCapabilityPackage de @agntia/ciberseguridad/capability-package. Sustituir composición antigua sin registrar IDs duplicados. Conectar puerto read al CyberSdkBridge y resolver identidad vigente desde host; no aceptar credenciales/recursos desde modelo. Calcular manifestDigest mediante validador C8 y digest canónico del padre antes de pin (no confundir content_digest con manifestDigest). No se verifica ejecución real de delegaciones ni integración en padre aquí. D045 permanece pendiente de resolución por orquestador.
## AG12
Consumir inventario AG01-inventory.json; bindings semánticos explícitos, no grants implícitos. Informar evaluación offline como evaluación de hechos suministrados, no auditoría en vivo. Diferenciar capacidades registradas, autorizadas y probadas.
## Estado
4/4 MT entregados. Focal PASS para SHA empaquetado; nuevo gate de procedencia pendiente de resultado. Sin merge ni despliegue. Integración, pruebas globales y certificación final a cargo de convergencia.