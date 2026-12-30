# Handoff para el Claude del servidor: terminar `agntia-ciberseguridad`

Fecha: 2026-12-30. Medido sobre `campaign/pentest-autonomo-20261229` en `9ee262e`.
Cada dato marcado como **medido** se ejecutó de nuevo ese día en un clon limpio; no se copió de informes anteriores.
[`HANDOFF-CLAUDE.md`](HANDOFF-CLAUDE.md) trata solo de llevar el paquete a `agente`. Este documento trata de ejecutar y terminar el producto. Si se contradicen, vale este.

## 1. Qué quiere el dueño

1. Proteger su propio software, empezando por `agente` y sus repositorios hijos.
2. Hacer hacking ético con autorización.
3. Vender pentests a empresas y ayudarlas a protegerse.

## 2. Dónde estamos

Hay una base de control sólida (permisos, evidencia, revisión humana, informes) y escáneres reales que funcionan. **Todavía no es un producto de pentest**: la aplicación no puede lanzar un escaneo por sí misma y no existe ninguna prueba activa contra una web o API.

| Objetivo | Estado | Qué falta |
|---|---|---|
| Analizar código propio | Cerca. Los escáneres funcionan lanzados a mano | Proceso worker, más reglas y base de vulnerabilidades real (T1 a T3) |
| Pentest activo de webs y APIs | No existe | Todo el motor activo (T5) |
| Vender a clientes | No | T1 a T6, revisión independiente y contratos |

### Qué funciona (medido)

| Comprobación | Resultado |
|---|---|
| Suite Python completa | 336 tests OK, 8 omitidos (son los de Docker) |
| Esos 8 tests con Docker y escáneres reales | 7 OK, 1 fallo del entorno (ver nota) |
| `adversarial_lab` | 117 OK |
| SDK TypeScript, Node 22 y Node 24 | 36 OK, 2 omitidos |
| CI de GitHub en `9ee262e` | 7 workflows en verde |
| `pip-audit` | Sin vulnerabilidades conocidas |
| Hashes de `handoff-agente/` y procedencia del SDK | Correctos |
| API real por HTTP | Arranca. Alta de activo, permiso, aprobación por otra persona, snapshot, plan y propuesta de laboratorio: OK |
| Controles negativos por HTTP | Sin token: 401. El analista no puede aprobar su propio permiso: 403. Tampoco ejecutar el laboratorio: 403 |
| Gitleaks, Semgrep y Trivy sobre copias de este repo y de parte de `agente` | Se ejecutan, pero en `agente` Semgrep y Trivy dieron cobertura parcial. OSV no se probó sobre código propio. Los avisos de Gitleaks revisados son datos de prueba o texto, no claves reales |

Nota: el fallo es `test_real_uid_files_network_proxy_and_secret_isolation`. La sonda lee ficheros de cgroup v2 y aquel contenedor usaba cgroup v1. En la CI pasa con el mismo commit. **En el servidor tiene que pasar**; compruébalo con `stat -fc %T /sys/fs/cgroup`, que debe decir `cgroup2fs`.

### Qué no funciona o no existe (medido)

1. **La aplicación no puede ejecutar escaneos.** `Worker`, `ContainerRunner` y el bucle `jobs/runner.py::serve` están escritos, pero solo los tests los montan juntos. El CLI únicamente tiene `serve` (la API). Además, `ReleaseGates` (`safety.py`) está cerrado por defecto y ninguna configuración lo abre. Un trabajo enviado por la API devuelve 202 con `state=blocked` y `error_code=release_gate_blocked`.
2. **No hay pentest activo.** `network_policy.py` valida destinos, pero ningún escáner abre conexiones. En `adversarial_lab`, ZAP, Schemathesis, Syft, PyRIT y garak son adaptadores sin binario (`BLOCKED`).
3. **El «laboratorio activo» no ataca nada.** `pentest/lab_active.py` busca patrones de texto en un snapshot. `lab_reproduced` significa «el patrón está presente», no «se ha explotado». No lo presentes a un cliente como explotación.
4. **Cobertura de análisis muy baja.** Semgrep tiene 2 reglas propias, ambas sobre `eval`. OSV se ha probado con una base sintética. Trivy solo revisa configuración, no vulnerabilidades de imágenes. Un resultado «sin hallazgos» hoy dice muy poco.
5. **El catálogo legal caducó** el 2026-12-10 (`governance/legal_sources.json`). Necesita revisión humana; no cambies solo la fecha.
6. **`npm test` falla en Node 22**, aunque `package.json` lo declara compatible, por el flag `--test-isolation=none`. Usa Node 24 o el comando de la sección 4.
7. **No hay licencia** ni canal privado para avisar de fallos, y el repositorio es **público**.

## 3. Ramas

- La rama del equipo contiene todo lo de `main`, salvo el commit de merge del PR 20, y se fusiona con `main` sin conflictos. No tiene PR abierto.
- Este documento está en `claude/confident-archimedes-979gml`, que parte de esa rama. Es la que hay que clonar.
- Las demás ramas ya están incluidas, salvo dos: `feat/quantum-security-scaffold` (13 commits, un esqueleto de unas 100 líneas) y `campaign/agente-install-code-20261203` (2 commits, sin revisar).
- El modo Ethical Hacker de `agente` trabaja sobre `main` de este repo. **Hasta que esto se fusione no verá nada de lo nuevo.**

## 4. Instalar y comprobar en el servidor

Requisitos: Linux x86_64, Python 3.11 o superior, Node 24 (o 22) y Docker con cgroup v2.

```bash
git clone --branch claude/confident-archimedes-979gml \
  https://github.com/uniscrolliabrain-cloud/agntia-ciberseguridad.git
cd agntia-ciberseguridad
bash scripts/preflight_linux.sh "$PWD"

python3 -m venv .venv && . .venv/bin/activate
pip install -e ".[dev]"
python -m unittest discover -s tests -t .              # esperado: 336 OK, 8 omitidos

python3 -m venv .venv-lab && .venv-lab/bin/pip install -e adversarial_lab
.venv-lab/bin/python -m unittest discover -s adversarial_lab/tests -t adversarial_lab/tests   # 117 OK

(cd typescript && npm ci && npm run build && node --test test/*.test.mjs)
```

Escáneres reales. Descarga versiones fijadas, comprueba su hash y construye las imágenes:

```bash
python scripts/prepare_scanner_images.py
python scripts/build_probe_image.py
AGNTIA_RUN_DOCKER_TESTS=1 python -m unittest \
  tests.docker.test_real_scanners tests.docker.test_extended_scanners -v   # esperado: 8 OK
```

### Arrancar la API

Guarda `server.json` fuera del repositorio. Solo lleva nombres de variables, nunca claves:

```json
{
  "data_dir": "/srv/agntia-cyber/state",
  "lab_mode": true,
  "principals": [
    {"id": "analista", "actor_id": "analista", "role": "analyst", "tenants": ["agntia"], "token_env": "CYBER_TOKEN_ANALISTA"},
    {"id": "revisor", "actor_id": "revisor", "role": "reviewer", "tenants": ["agntia"], "token_env": "CYBER_TOKEN_REVISOR"}
  ],
  "approved_workspace_roots": ["/srv/agntia-cyber/work"],
  "targets": {
    "repo-propio": {"tenant_id": "agntia", "kind": "repository", "location": "/srv/agntia-cyber/work/repo"}
  },
  "validation_lab_refs": ["repo-propio"],
  "tool_policy_hashes": {
    "gitleaks": "HASH", "osv": "HASH", "semgrep": "HASH", "trivy": "HASH"
  },
  "consents": {
    "permiso-propio": {
      "tenant_id": "agntia", "target_refs": ["repo-propio"], "profiles": ["static_read"],
      "evidence_ref": "autorizacion-interna-001", "authority_actor_id": "revisor",
      "starts_at": "2026-12-30T00:00:00Z", "expires_at": "2027-01-30T00:00:00Z"
    }
  }
}
```

- Cada `HASH` es el `policy_hash` de `state/scanner-build/images.json`. Sin ellos, plan y envío devuelven 424.
- La carpeta de `location` debe existir. Usa una copia del código, no el checkout de trabajo.
- Genera dos tokens distintos y cárgalos como variables de entorno desde el gestor de secretos.

```bash
agntia-ciberseguridad serve --config /ruta/privada/server.json   # 127.0.0.1:8012
curl http://127.0.0.1:8012/health/ready                           # "ready": true
```

`security_scanners_ready: false` es lo esperado hasta terminar T1. Mantén la API en `127.0.0.1`; no la publiques en internet. `infra/compose.yaml` no se ha probado en esta medición y no incluye worker.

## 5. Mapa del código

| Ruta | Qué hace |
|---|---|
| `agntia_ciberseguridad/app.py`, `config.py`, `auth.py`, `service.py` | API, configuración, identidad, activos y permisos |
| `snapshots.py`, `evidence/`, `reports.py`, `reviews.py` | Copia sellada del objetivo, evidencia cifrada, informes y revisión |
| `jobs/`, `scanning.py`, `runners/`, `adapters/` | Cola, frontera de escaneo, contenedores aislados y lectura de resultados |
| `safety.py`, `network_policy.py` | Puertas de ejecución y validación de destinos |
| `pentest/` | Plan, correlación, cadenas hipotéticas, laboratorio de patrones y cobertura |
| `governance/`, `agents/` | Privacidad, fraude, incidentes, remediación y control de agentes |
| `typescript/` | SDK y paquete C8 `0.1.0-alpha.10` con 45 capacidades |
| `adversarial_lab/` | Laboratorio aparte con gemelos sintéticos. No importarlo desde el producto |

## 6. Situación en `agente`

`HANDOFF-CLAUDE.md` dice que en `agente` está todo pendiente. No es exacto. En su `main` (`e511a9f3`) ya hay:

- Los artefactos `alpha.2` y `alpha.4` en `vendor/`, y un instalador del paquete en `apps/server/src/engine/capabilities/final-child-packages.ts`, fijado a `alpha.4`.
- Un puente en `apps/server/src/engine/security-v2/` con 3 capacidades, todas de lectura: activos, hallazgos y trabajos.
- El modo Ethical Hacker en `apps/server/src/code/ethical-hacker.ts`.

Falta pasar de `alpha.4` a `alpha.10`, conectar los puertos nuevos y probarlo de extremo a extremo. En el código no se ha encontrado, fuera de los tests, quién entrega al instalador el puerto `cyber` que necesita; no se ha comprobado producción. Modificar `agente` requiere autorización del dueño.

## 7. Qué hacer, en orden

### T1. Que la aplicación pueda escanear lo propio
Añadir `agntia-ciberseguridad worker --config … --images state/scanner-build/images.json`, que una `JobStore`, `StaticScanner`, `ContainerRunner` y `serve`. Debe ser un proceso separado de la API, y solo él accede a Docker.

Para las puertas, no pongas `ReleaseGates(True, True, True)` en el código. Propuesta: un permiso distinto para activos propios, activo solo con `lab_mode` y una lista explícita de objetivos, con la puerta de clientes cerrada. API y worker deben aplicar la misma regla. **Es un cambio de control de seguridad: el dueño tiene que aprobar el diseño antes.**

Terminado cuando: un trabajo enviado por HTTP sobre un repo propio acaba en `completed` con hallazgos e informe, y uno sobre un objetivo fuera de la lista sigue en `blocked`.

### T2. Que los resultados sirvan
Base OSV real con actualización y caducidad; reglas Semgrep revisadas (inyección, SSRF, rutas, autenticación, criptografía) y con licencia que permita uso comercial; vulnerabilidades de imágenes y SBOM.

Terminado cuando: cada regla tiene un caso vulnerable y otro limpio, y hay una medida de falsos positivos.

### T3. Primer uso real: proteger lo propio
Escanear `agente` y los repositorios hijos, revisar los hallazgos a mano, corregir y volver a probar. **Los fallos sin corregir no se escriben en este repositorio, porque es público.**

### T4. Llevar `alpha.10` a `agente`
Seguir `HANDOFF-CLAUDE.md` con las correcciones de la sección 6.

### T5. Pentest activo
Primero contra una aplicación vulnerable de laboratorio (por ejemplo, OWASP Juice Shop) en una red Docker sin salida a internet. Después, contra un entorno de pruebas propio. Orden sugerido: ZAP pasivo, Schemathesis para APIs, pruebas de control de acceso entre usuarios y, por último, comprobaciones activas de una lista cerrada.

Controles obligatorios: salida de red limitada al objetivo autorizado, comprobando la IP en cada conexión; ventana horaria; límite de peticiones; parada de emergencia y registro completo.

Terminado cuando: encuentra fallos conocidos del laboratorio y se demuestra que no puede salir del alcance.

### T6. Antes del primer cliente
Revisión de seguridad por alguien externo, licencia, catálogo legal al día, copias de seguridad con restauración probada, contrato con autorización firmada por el titular (alcance, fechas, contacto de emergencia), acuerdo de tratamiento de datos y seguro de responsabilidad civil. Matriz completa en [`docs/operacion-actual/02-MATRIZ-CIERRE-PRODUCCION.md`](docs/operacion-actual/02-MATRIZ-CIERRE-PRODUCCION.md).

## 8. Decisiones del dueño

1. ¿Se fusiona la rama del equipo en `main`?
2. ¿El repositorio pasa a privado? Recomendado antes de T3.
3. ¿Se aprueba el permiso separado para activos propios de T1?
4. ¿Qué servidor se usa? Mejor uno dedicado: quien controla Docker controla la máquina.
5. ¿Quién hace la revisión independiente?

## 9. Reglas

- Leer `AGENTS.md`. Trabajar en rama, sin tocar `main` ni desplegar sin permiso.
- Ninguna prueba contra sistemas de terceros sin autorización escrita del titular. Contra sistemas propios en marcha, pedir antes un sí para ese objetivo concreto.
- Nada de claves, datos de clientes ni fallos sin corregir en Git.
- No marcar nada como PASS sin ejecutarlo. `production_enabled` sigue en `false`.
- El modelo propone; una persona distinta aprueba.
- El repositorio tiene más de 380 documentos Markdown y muchos están superados. Ante la duda, manda el código.

## 10. Mensaje para empezar

> Lee `HANDOFF-SERVIDOR.md` y `AGENTS.md`. Haz la sección 4 completa en este servidor y dime, con la salida real, qué pasa y qué falla. No cambies código todavía. Después proponme el diseño de T1, con el permiso separado para activos propios, y espera mi aprobación.
