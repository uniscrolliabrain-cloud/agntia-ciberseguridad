import copy
import json
import unittest
from scripts.check_production_ledger import DOCS, validate

class ProductionLedgerTests(unittest.TestCase):
    def setUp(self):
        self.ledger = json.loads((DOCS / "ledger.json").read_text(encoding="utf-8"))

    def test_inventory_and_gates(self):
        self.assertEqual(validate(self.ledger)["capabilities"], 51)
        self.assertEqual(validate(self.ledger)["gates"], 14)

    def test_missing_or_duplicate_capability(self):
        self.ledger["capabilities"][-1] = copy.deepcopy(self.ledger["capabilities"][0])
        with self.assertRaisesRegex(ValueError, "capability coverage"):
            validate(self.ledger)

    def test_pass_requires_evidence(self):
        self.ledger["gates"][0]["evidence"] = []
        with self.assertRaisesRegex(ValueError, "gate evidence"):
            validate(self.ledger)

    def test_cannot_promote_lab(self):
        row = next(r for r in self.ledger["capabilities"] if r["id"] == "W16")
        row["export"] = "C8_CANDIDATE"
        with self.assertRaisesRegex(ValueError, "lab exclusion"):
            validate(self.ledger)

    def test_ledger_cannot_enable_production(self):
        self.ledger["production_enabled"] = True
        with self.assertRaisesRegex(ValueError, "cannot grant production"):
            validate(self.ledger)
