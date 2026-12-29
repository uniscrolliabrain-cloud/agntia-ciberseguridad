"""Host identity cannot come from the model or bypass child permissions."""
import unittest
from unittest.mock import Mock

from agntia_ciberseguridad.host_bridge import HostIdentity, resolve_host_read
from agntia_ciberseguridad.errors import DomainError


class HostBridgeTests(unittest.TestCase):
    def setUp(self):
        self.service = Mock()
        self.service.auth.current.return_value = Mock(
            actor_id="actorA", tenants=("tenantA",)
        )
        self.identity = HostIdentity(
            tenant_id="tenantA", principal_binding_id="bindingA",
            host_actor_id="actorA", assurance="verified_host",
            correlation_id="synthetic-001",
        )

    def test_missing_identity_fails_closed(self):
        with self.assertRaises(DomainError) as caught:
            resolve_host_read(self.service, None, "assets.read")
        self.assertEqual(caught.exception.code, "HOST_IDENTITY_NOT_CONFIGURED")

    def test_write_capability_is_never_exposed(self):
        with self.assertRaises(DomainError):
            resolve_host_read(self.service, self.identity, "jobs.submit")
        self.service.authorize.assert_not_called()

    def test_mismatched_actor_is_rejected(self):
        self.service.auth.current.return_value.actor_id = "other"
        with self.assertRaises(DomainError) as caught:
            resolve_host_read(self.service, self.identity, "assets.read")
        self.assertEqual(caught.exception.code, "HOST_IDENTITY_MISMATCH")

    def test_current_child_authorization_is_required(self):
        principal = resolve_host_read(self.service, self.identity, "findings.read")
        self.service.authorize.assert_called_once_with(
            principal, "tenantA", "findings.read"
        )

    def test_assurance_marker_is_explicit(self):
        with self.assertRaises(ValueError):
            HostIdentity("tenantA", "bindingA", "actorA", "unverified", "trace")


if __name__ == "__main__":
    unittest.main()


class HostCapabilityBridgeTests(unittest.TestCase):
    def setUp(self):
        from agntia_ciberseguridad.host_bridge import resolve_host_capability
        self.resolve = resolve_host_capability
        self.service = Mock()
        self.service.auth.current.return_value = Mock(actor_id="actorA", tenants=("tenantA",))
        self.identity = HostIdentity(
            tenant_id="tenantA", principal_binding_id="bindingA",
            host_actor_id="actorA", assurance="verified_host",
            correlation_id="synthetic-002",
        )

    def test_missing_identity_fails_closed_before_capability_lookup(self):
        with self.assertRaises(DomainError) as caught:
            self.resolve(self.service, None, "security.audit.submit")
        self.assertEqual(caught.exception.code, "HOST_IDENTITY_NOT_CONFIGURED")
        self.service.authorize.assert_not_called()

    def test_known_c8_capability_maps_to_child_permission_only(self):
        for c8, child in (
            ("security.assets.read", "assets.read"),
            ("security.audit.preview", "audits.preview"),
            ("security.audit.submit", "jobs.submit"),
            ("security.fraud.message.evaluate", "governance.propose"),
            ("security.incident.open", "governance.propose"),
            ("security.remediation.propose", "governance.propose"),
            ("security.report.generate", "reports.create"),
            ("security.pentest.plan", "audits.preview"),
            ("security.pentest.submit", "jobs.submit"),
            ("security.pentest.status.read", "findings.read"),
            ("security.pentest.retest", "jobs.submit"),
            ("security.pentest.notebook.read", "audits.preview"),
            ("security.pentest.decide", "audits.preview"),
            ("security.pentest.validation.propose", "governance.propose"),
            ("security.pentest.validation.execute", "governance.review"),
        ):
            with self.subTest(c8=c8):
                self.service.authorize.reset_mock()
                if hasattr(self.service.auth.current.return_value, "actor_id"):
                    self.service.auth.current.return_value.actor_id = "actorA"
                self.resolve(self.service, self.identity, c8)
                self.service.authorize.assert_called_once_with(
                    self.service.auth.current.return_value, "tenantA", child
                )

    def test_unknown_shell_or_generic_capability_is_rejected(self):
        for capability in ("shell", "http.fetch", "jobs.submit", "security.rollback", "security.configuration.evaluate"):
            with self.subTest(capability=capability):
                with self.assertRaises(DomainError) as caught:
                    self.resolve(self.service, self.identity, capability)
                self.assertEqual(caught.exception.code, "forbidden")

    def test_actor_mismatch_is_rejected_for_extended_capability(self):
        self.service.auth.current.return_value.actor_id = "actorB"
        with self.assertRaises(DomainError) as caught:
            self.resolve(self.service, self.identity, "security.report.generate")
        self.assertEqual(caught.exception.code, "HOST_IDENTITY_MISMATCH")
