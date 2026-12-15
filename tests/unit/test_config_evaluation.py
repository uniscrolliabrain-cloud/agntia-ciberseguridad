import hashlib
import json
import unittest

from pydantic import ValidationError
from agntia_ciberseguridad.config_evaluation import evaluate_configuration


BASE = {
    "schema_version": 1,
    "mfa_required": True,
    "tls_required": True,
    "public_admin_access": False,
    "audit_logging_enabled": True,
    "backups_encrypted": True,
}


class ConfigurationEvaluationTests(unittest.TestCase):
    def test_baseline_pass_is_not_security_guarantee(self):
        result = evaluate_configuration(BASE)
        self.assertEqual(result.status, "pass")
        self.assertFalse(result.security_guarantee)
        self.assertEqual(len(result.checks), 5)
        self.assertTrue(all(c.status == "pass" for c in result.checks))

    def test_reproducibility_and_digest(self):
        first = evaluate_configuration(BASE)
        second = evaluate_configuration(dict(reversed(list(BASE.items()))))
        self.assertEqual(first, second)
        body = first.model_dump(mode="json", exclude={"result_digest"})
        digest = hashlib.sha256(json.dumps(body, sort_keys=True,
            separators=(",", ":"), ensure_ascii=True).encode()).hexdigest()
        self.assertEqual(first.result_digest, digest)

    def test_failure_severity_and_evidence(self):
        result = evaluate_configuration({**BASE, "public_admin_access": True})
        self.assertEqual(result.status, "findings")
        failures = [c for c in result.checks if c.status == "fail"]
        self.assertEqual(len(failures), 1)
        self.assertEqual(failures[0].rule_id, "CFG-03")
        self.assertEqual(failures[0].severity, "high")
        self.assertIs(failures[0].observed, True)
        self.assertIs(failures[0].expected, False)
        self.assertNotEqual(result.input_digest, evaluate_configuration(BASE).input_digest)

    def test_unknown_is_not_pass(self):
        result = evaluate_configuration({**BASE, "mfa_required": None})
        self.assertEqual(result.status, "incomplete")
        self.assertEqual(result.checks[0].status, "unknown")

    def test_failure_and_unknown_remain_distinct(self):
        result = evaluate_configuration({**BASE, "mfa_required": None, "tls_required": False})
        self.assertEqual(result.status, "findings")
        self.assertEqual(result.checks[0].status, "unknown")
        self.assertEqual(result.checks[1].status, "fail")

    def test_rejects_invalid_input(self):
        for raw in ({**BASE, "tls_required": "true"}, {**BASE, "tls_required": 1},
                    {**BASE, "schema_version": 2}, {**BASE, "token": "synthetic"},
                    {k: v for k, v in BASE.items() if k != "tls_required"}):
            with self.subTest(raw=raw), self.assertRaises(ValidationError):
                evaluate_configuration(raw)


if __name__ == "__main__":
    unittest.main()
