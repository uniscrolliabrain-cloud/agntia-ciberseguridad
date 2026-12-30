# Linux staging — MT02
## Diagnóstico sin cambios
En checkout de esta rama, ejecutar:
```bash
bash scripts/preflight_linux.sh /workspace
```
El resultado solo contiene versiones, recursos, UID y estado de socket local; no valores de secretos.
Comprobar disco de raíz y volumen por separado: 8 GB libres declarados no acreditan espacio Docker.
Comprobar cgroup visible y límites efectivos del proveedor. No asumir RAM del host disponible al contenedor.
Socket reachable no certifica aislamiento. El runner actual usa daemon local de confianza.
Si la VM de coding carece de daemon dedicado o comparte credenciales, usarla solo para desarrollo/tests.
No montar socket en API o sandbox de coding, añadir privilegios, cambiar grupos ni instalar daemon sin autorización.
## Entorno reproducible de desarrollo
Python 3.11/3.12 y Node 24 (referencia de empaquetado), Node 22.22 (compatibilidad).
Desde checkout revisado del hijo, en un venv nuevo, sin datos de clientes:
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[dev]'
npm --prefix typescript ci --ignore-scripts --no-audit --no-fund
npm --prefix typescript run build
node --test typescript/test/*.test.mjs
python -m unittest tests.contracts.test_python_ts tests.contracts.test_agent_sdk_live -v
python -m unittest discover -s tests -v
npm --prefix typescript run provenance:check
```
En Node22 usar la ruta explícita anterior: el script npm test publicado en alpha.3 sigue usando un flag Node24.
No modificar package.json, lock, PROVENANCE ni versión del SDK para arreglar la ejecución de tests.
Instalación de producto: usar wheelhouse/lock del bundle verificado, no pip editable. Ver runbook existente.
## Laboratorio OCI separado
Seguir [runbook](../operations/RUNBOOK.md), [scanners](../../infra/scanners/README.md) y MT03.
Usar un host Linux dedicado, arquitectura soportada, daemon privado y almacenamiento suficiente.
Descarga/build de imágenes por operador, sin auto-pull en scan; comprobar digest, política, CPU/RAM/PID.
No ejecutar sobre repositorios reales ni exponer puertos hasta alcance y gates aprobados.
Si la VM no admite Docker seguro, CI cubre fixtures; host persistente queda BLOCKED.
