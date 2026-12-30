"""Strict host-to-child identity boundary. No LLM-originated identity is trusted.

Host verification (signature/session/RLS) MUST occur in the parent before calling
this pure adapter. This module cannot attest the parent has done so.
"""
from dataclasses import dataclass
from typing import Literal
from .errors import reject

_READ_CAPABILITIES = {
    "assets.read": "assets.read",
    "findings.read": "findings.read",
    "jobs.read": "jobs.read",
    "reports.read": "reports.read",
    "security.assets.read": "assets.read",
    "security.findings.read": "findings.read",
    "security.jobs.read": "jobs.read",
}
# Explicit C8 identifier -> child server capability. Requests are still authorized
# by the current child principal; approval, scope and receipts stay in the server.
_HOST_CAPABILITIES = {
    **_READ_CAPABILITIES,
    "security.audit.preview": "audits.preview",
    "security.audit.submit": "jobs.submit",
    "security.report.generate": "reports.create",
    "security.fraud.message.evaluate": "governance.propose",
    "security.incident.open": "governance.propose",
    "security.remediation.propose": "governance.propose",
    "security.scan.secrets": "jobs.submit",
    "security.scan.dependencies": "jobs.submit",
    "security.scan.source": "jobs.submit",
    "security.scan.container": "jobs.submit",
    "security.evidence.read": "evidence.read",
    "security.metrics.read": "jobs.read",
    "security.notes.propose": "notes.propose",
    "security.assets.register": "assets.register",
    "security.incident.timeline.read": "governance.read",
    "security.privacy.review": "privacy.propose",
    "security.privacy.breach.prepare": "privacy.propose",
    "security.findings.triage": "reviews.propose",
    "security.asset.read": "assets.read",
    "security.grant.read": "grants.read",
    "security.snapshot.read": "assets.read",
    "security.findings.history.read": "findings.read",
    "security.report.read": "reports.read",
    "security.audit.integrity.read": "audit.read",
    "security.budget.read": "budget.read",
    "security.governance.sources.read": "governance.read",
    "security.agent.manifests.read": "agents.read",
    "security.job.cancel": "jobs.cancel",
    "security.pentest.plan": "audits.preview",
    "security.pentest.submit": "jobs.submit",
    "security.pentest.status.read": "findings.read",
    "security.pentest.retest": "jobs.submit",
    "security.pentest.notebook.read": "audits.preview",
    "security.pentest.decide": "audits.preview",
    "security.pentest.validation.propose": "governance.propose",
    "security.pentest.validation.execute": "governance.review",
    "security.pentest.attack.catalog.read": "audits.preview",
    "security.pentest.lab.run.propose": "governance.propose",
    "security.pentest.lab.run.execute": "governance.review",
    "security.pentest.coverage.read": "audits.preview",
    "security.pentest.decision.record": "governance.propose",
}


@dataclass(frozen=True)
class HostIdentity:
    tenant_id: str
    principal_binding_id: str
    host_actor_id: str
    assurance: Literal["verified_host"]
    correlation_id: str

    def __post_init__(self):
        for value in (self.tenant_id, self.principal_binding_id,
                      self.host_actor_id, self.correlation_id):
            if not isinstance(value, str) or not value or len(value) > 128:
                raise ValueError("Invalid host identity field")
        if self.assurance != "verified_host":
            raise ValueError("Host identity must be verified upstream")


def _resolve(service, identity: HostIdentity | None, child_capability: str):
    if identity is None:
        reject("HOST_IDENTITY_NOT_CONFIGURED", "Host identity is required", 424)
    if not isinstance(identity, HostIdentity):
        reject("HOST_IDENTITY_NOT_CONFIGURED", "Host identity is invalid", 424)
    principal = service.auth.current(identity.principal_binding_id)
    if principal.actor_id != identity.host_actor_id:
        reject("HOST_IDENTITY_MISMATCH", "Host and child principal differ", 403)
    service.authorize(principal, identity.tenant_id, child_capability)
    return principal


def resolve_host_read(service, identity: HostIdentity | None, capability: str):
    """Return a current child principal only if both identities and scope agree.

    The parent must construct HostIdentity from its authenticated server context,
    never from a chat payload or a client-supplied header alone.
    """
    _require_identity(identity)
    if not isinstance(capability, str) or capability not in _READ_CAPABILITIES:
        reject("forbidden", "Host bridge only permits read capabilities", 403)
    return _resolve(service, identity, _READ_CAPABILITIES[capability])


def resolve_host_capability(service, identity: HostIdentity | None, capability: str):
    """Resolve an explicit C8 capability; unknown identifiers fail closed.

    Missing or invalid host identity is reported before permission checks so a
    caller cannot use the difference to probe the capability catalogue.
    """
    _require_identity(identity)
    if not isinstance(capability, str) or capability not in _HOST_CAPABILITIES:
        reject("forbidden", "Capability not admitted by host bridge", 403)
    return _resolve(service, identity, _HOST_CAPABILITIES[capability])


def _require_identity(identity):
    if identity is None:
        reject("HOST_IDENTITY_NOT_CONFIGURED", "Host identity is required", 424)
    if not isinstance(identity, HostIdentity):
        reject("HOST_IDENTITY_NOT_CONFIGURED", "Host identity is invalid", 424)
