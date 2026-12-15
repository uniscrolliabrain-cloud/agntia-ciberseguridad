"""Offline assessment of explicitly supplied configuration facts.

No authority decisions, I/O, credentials, timestamps, or external effects.
Unknown facts are not treated as secure. Findings are not scanner observations.
"""
import hashlib
import json
from typing import Literal
from pydantic import StrictBool
from .contracts import Model, Hash

RULESET = "configuration-baseline-v1"

class ConfigurationSnapshot(Model):
    schema_version: Literal[1]
    mfa_required: StrictBool | None
    tls_required: StrictBool | None
    public_admin_access: StrictBool | None
    audit_logging_enabled: StrictBool | None
    backups_encrypted: StrictBool | None

class ConfigurationCheck(Model):
    rule_id: str
    field: str
    expected: StrictBool
    observed: StrictBool | None
    status: Literal["pass", "fail", "unknown"]
    severity: Literal["high", "medium"]

class ConfigurationAssessment(Model):
    schema_version: Literal[1] = 1
    ruleset: Literal["configuration-baseline-v1"] = RULESET
    input_digest: Hash
    checks: list[ConfigurationCheck]
    status: Literal["findings", "incomplete", "pass"]
    security_guarantee: Literal[False] = False
    result_digest: Hash

_RULES = (
    ("CFG-01", "mfa_required", True, "high"),
    ("CFG-02", "tls_required", True, "high"),
    ("CFG-03", "public_admin_access", False, "high"),
    ("CFG-04", "audit_logging_enabled", True, "medium"),
    ("CFG-05", "backups_encrypted", True, "medium"),
)

def _digest(value: dict) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode("utf-8")).hexdigest()

def evaluate_configuration(raw: object) -> ConfigurationAssessment:
    snapshot = ConfigurationSnapshot.model_validate(raw)
    checks = []
    for rule_id, field, expected, severity in _RULES:
        observed = getattr(snapshot, field)
        status = "unknown" if observed is None else "pass" if observed == expected else "fail"
        checks.append(ConfigurationCheck(rule_id=rule_id, field=field, expected=expected,
                                         observed=observed, status=status, severity=severity))
    status = "findings" if any(c.status == "fail" for c in checks) else "incomplete" if any(c.status == "unknown" for c in checks) else "pass"
    body = {"schema_version": 1, "ruleset": RULESET,
            "input_digest": _digest(snapshot.model_dump(mode="json")),
            "checks": [c.model_dump(mode="json") for c in checks],
            "status": status, "security_guarantee": False}
    return ConfigurationAssessment.model_validate({**body, "result_digest": _digest(body)})
