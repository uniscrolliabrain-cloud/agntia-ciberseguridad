# Validación ofensiva controlada en laboratorio autorizado — 2026-12-29

Diseño e implementación inicial para contrastar una hipótesis del pentester
(`pentest-chain-v1`) contra un **gemelo sintético de laboratorio** construido a
partir del snapshot verificado. Sin red externa, sin credenciales reales, sin
ejecutar código del activo y con aprobación humana separada.

No es producción ni una prueba sobre sistemas de clientes. `production_enabled=false`
y la ejecución de clientes sigue tras los gates de release. Este documento no
autoriza pruebas activas contra terceros ni objetivos reales.

## 1. Reglas duras del laboratorio

| Regla | Implementación |
|---|---|
| Solo laboratorio autorizado por servidor | `settings.lab_mode=true` y `asset.target_ref` en `settings.validation_lab_refs` (lista de configuración, máximo 16). Si falta cualquiera: `validation_lab_only` (424). |
| Sin red externa | El módulo `pentest/lab_validation.py` no importa cliente HTTP, sockets ni subprocesos. El resultado declara `external_network: false`. |
| Sin credenciales reales | Solo se reconocen canarios sintéticos `AGNTIA_TEST_SECRET_[A-Za-z0-9]{16,100}`. Cualquier otro material en la línea señalada devuelve `lab_refused_non_synthetic` y nunca se prueba, imprime ni guarda. |
| Sin ejecución de código del activo | Semgrep se valida de forma estática (`eval`/`exec` presente; plantilla exacta o solo presencia). Nunca se ejecuta carga útil (`payload_executed: false`, `host_code_executed: false`). |
| Sin efectos sobre el hallazgo | El resultado no cambia `finding_current`. El revisor decide después con `POST reviews/proposals` y aprobación humana. |
| Aprobación humana separada | Propone un analista (`governance.propose`). Revisa **otro** humano con `governance.review`, evidencia revisada y `competence_ref`, mediante `Cases.review` (separación de funciones, caducidad 30 días). Ejecuta un humano autorizado con la revisión vigente (`require_human`). |
| Sin autoridad del modelo | Un LLM puede pedir la propuesta, pero no revisar ni ejecutar: ambos pasos exigen principal humano. Activo, grant, snapshot e hipótesis se validan en servidor. |

## 2. Flujo

```
pentest/status  ──►  hipótesis (hypothesis_only, confirmed:false)
      │
      ▼
POST /v1/tenants/{tenant}/pentest/validations                 (analista, governance.propose)
      │   valida grant/snapshot/hipótesis vigente + lab autorizado
      │   crea governance record kind=pentest_validation, state=proposed
      ▼
POST /v1/tenants/{tenant}/governance/records/{id}/review      (otro humano, governance.review)
      │   exige evidencia revisada y competence_ref; guarda revisión y caducidad
      ▼
POST /v1/tenants/{tenant}/pentest/validations/{id}/execute-lab (humano con governance.review)
      │   revalida origen (hipótesis, hallazgos, snapshot, grant)
      │   ejecuta sonda pura sobre el snapshot verificado
      ▼
state=executed_lab + resultado con hash  ──►  visible en pentest/status
      │
      └─► revisión humana con reviews.propose (confirm / false_positive / ...)
```

Estados del registro: `proposed` → `reviewed` → `executed_lab`. Si la hipótesis,
los hallazgos, el grant o el snapshot cambian entre la propuesta y la ejecución,
`execute-lab` marca `stale_origin` y rechaza con 409 `validation_stale`. Una
ejecución repetida sobre `executed_lab` es idempotente y verifica el hash del
resultado; no existe estado intermedio «executing» porque la sonda es pura y de
solo lectura.

Clave de idempotencia de la propuesta:
`labval-<hypothesis_id[:24]>-<snapshot_id>-r<grant_revision>`.

## 3. Sondas por familia de hallazgo

Todas leen como máximo 64 KiB de un fichero regular dentro del snapshot
verificado, rechazan rutas con `..` o fuera del directorio y no escriben nada.
Política versionada: `pentest-lab-validation-v1`.

| Herramienta | Sonda | Resultado `lab_reproduced` | Límite honesto |
|---|---|---|---|
| `gitleaks` | `secret_canary_probe` | El fichero contiene un canario sintético y un verificador en proceso acepta solo el patrón sintético | No valida credenciales reales; material no sintético se rechaza (`lab_refused_non_synthetic`) |
| `semgrep` | `unsafe_code_probe` | Plantilla sintética exacta `def run(value): return eval(value)` o presencia estática de `eval(`/`exec(` | No ejecuta código ni confirma explotación; `static_presence_only` si no es la plantilla exacta |
| `osv` | `dependency_advisory_probe` | Componente presente en el manifiesto y aviso sintético (`CVE-2099-*` o `AGNTIA-*`) | Sin base de avisos offline; avisos reales quedan `lab_inconclusive`; `reachability: not_tested` |
| `trivy` | `configuration_probe` | El fichero JSON es un snapshot de configuración y la evaluación offline (`configuration-baseline-v1`) da `findings` | `incomplete` → `lab_inconclusive`; `pass` → `lab_not_reproduced` |

Agregación para hipótesis con varios hallazgos (cadenas y `co_located_findings`):
si algún miembro es `lab_refused_non_synthetic` → ese; si alguno es
`lab_inconclusive` → `lab_inconclusive`; si todos son `lab_reproduced` →
`lab_reproduced`; si no → `lab_not_reproduced`.

## 4. Resultado

Campos principales del resultado (guardado en `fields.result` con `result_hash`):

```json
{
  "schema_version": 1,
  "policy_version": "pentest-lab-validation-v1",
  "outcome": "lab_reproduced",
  "reproduced_in_synthetic_twin": true,
  "confirmation_scope": "synthetic_lab_only",
  "synthetic_twin_only": true,
  "external_network": false,
  "real_credentials_used": false,
  "code_executed_in_host": false,
  "production_exploitation_confirmed": false,
  "production_impact": "not_tested"
}
```

`lab_reproduced` significa que el gemelo sintético reproduce las condiciones
observadas. **No** significa explotación en producción, impacto real ni
alcanzabilidad externa. El resumen de `pentest/status` sigue devolviendo
`confirmed_exploitable: 0`.

## 5. Integración con el estado del pentester

`GET /v1/tenants/{tenant}/pentest/status` añade:

- `lab_validation.lab_mode`, `asset_allowlisted`, `available` y `validations`
  (hasta 50 registros minimizados: id, estado, revisión, hipótesis, tipo,
  snapshot, resultado y hashes).
- En cada hipótesis: `lab_validation` con la última validación de esa hipótesis
  (o `null`).
- `next_actions`: `propose_lab_validation` con hasta 20 IDs de hipótesis cuando
  el laboratorio está disponible y hay hipótesis activas.

No se añaden tablas ni migraciones: se reutiliza `governance_records` con el
tipo nuevo `pentest_validation`, `governance_history`, `governance_keys`,
`finding_current` y `finding_observations`. Permisos reutilizados:
`audits.preview`, `findings.read`, `jobs.read`, `governance.propose`,
`governance.read` y `governance.review`. Los dos endpoints nuevos son:

- `POST /v1/tenants/{tenant}/pentest/validations` (201)
- `POST /v1/tenants/{tenant}/pentest/validations/{record_id}/execute-lab`

La revisión usa la ruta existente
`POST /v1/tenants/{tenant}/governance/records/{record_id}/review`.

Las dos rutas se exportan a C8 en `0.1.0-alpha.9` como
`security.pentest.validation.propose` (permiso hijo `governance.propose`) y
`security.pentest.validation.execute` (permiso hijo `governance.review`), ambas con
`requiresApproval: true`, `sideEffects: write("governance-record")` e idempotencia.
El paquete SDK añade `pentestValidationPropose` y `pentestValidationExecute`. Las
banderas `requires_human_review` y `human_review_evidence_required` de la propuesta se
verifican en cliente; el servidor sigue siendo la autoridad que exige un principal
humano con `governance.review` y una revisión vigente en la ejecución.

## 6. Archivos y evidencia

| Archivo | Cambio |
|---|---|
| `agntia_ciberseguridad/pentest/lab_validation.py` | Sondas puras, propuesta, ejecución con revisión humana, agregación e integridad. |
| `agntia_ciberseguridad/pentest/routes.py` | 2 rutas nuevas; revisión por la ruta de gobernanza existente. |
| `agntia_ciberseguridad/pentest/engine.py` | `status` incluye `lab_validation`, anota hipótesis y acción siguiente. |
| `agntia_ciberseguridad/config.py` | `validation_lab_refs` (allowlist de activos de laboratorio). |
| `agntia_ciberseguridad/governance/store.py` | Nuevo tipo `pentest_validation` en `KINDS`. |
| `tests/integration/test_pentest_lab_validation.py` | 8 tests de foco: sondas, allowlist/lab_mode, revisión humana, separación de funciones, evidencia sin revisar, idempotencia, material no sintético rechazado, `stale_origin`, aislamiento de tenant y API. |
| `typescript/src/capability-package.ts` | `0.1.0-alpha.9`: 2 capacidades C8 de validación (40 en total) con aprobación humana obligatoria. |
| `typescript/src/client.ts` | `pentestValidationPropose` y `pentestValidationExecute` con entrada cerrada y verificación estricta de la respuesta. |
| `agntia_ciberseguridad/host_bridge.py` | Allowlist C8 ampliada a 40 IDs; las nuevas se mapean a `governance.propose` y `governance.review`. |

Pruebas ejecutadas el 2026-12-29:

- `python3 -m unittest tests.integration.test_pentest_lab_validation` → 8 tests OK.
- `python3 -m unittest tests.integration.test_pentest_campaign tests.unit.test_host_bridge` → 21 tests OK (10 + 11).
- SDK TypeScript: `capability-package.test.mjs` + `client.test.mjs` → 20 pass, 1 skip (live contract sin servidor).
- Empaquetado alpha.9: `downloads/agntia-ciberseguridad-0.1.0-alpha.9.tgz` (40404 bytes, SHA256 `5b72e3ed6094beca39546dd78bf827182a5f8f891da3c7b557b7001ecf8a022d`, content digest `7ec3603ac15654e01475a5e46de309756e15c37ef79ddc8fbb7ae8761f4ac8b2`); `verify-consumer` PASS; `pack:deterministic` produjo el mismo SHA256 dos veces.

Los tests usan escáner simulado y snapshots sintéticos; no acreditan ejecución
de binarios reales ni pruebas sobre sistemas reales.

## 7. Límites y pendientes

- No hay ejecución real de exploits ni red de laboratorio. La validación es
  estática pura sobre el snapshot; una sonda activa requeriría un laboratorio
  aislado separado con aprobación propia.
- OSV real y configuraciones fuera de la línea base quedan `lab_inconclusive`;
  no se inventa una base de avisos ni explotabilidad.
- Fijar el pin `0.1.0-alpha.9` en `agente` y conectar los dos puertos SDK; el
  servidor ya exige aprobación humana obligatoria.
- Conectar en `agente` la propuesta automática desde `next_actions`, la UI de
  revisión/evidencia y el registro de resultados en la memoria canónica.
- Revisión independiente, aceptación del owner, licencia/DPA y
  `production_enabled=false` siguen pendientes.
